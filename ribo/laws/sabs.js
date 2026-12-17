/* Law 2: the Statutory Accident Benefits Schedule (SABS), O. Reg. 34/10, as it reads from July 1, 2026.
   Every rule, number and deadline carries its section. Dollar amounts come only from the regulation text
   or from OAP 1 (RIBO's Consolidated Examinee Resource). Where the regulation says "the amount fixed by the
   optional benefit", the page says so and shows no figure. */
(function(){
const ID="sabs",P="lw-sabs-";
const SRC={t:"Statutory Accident Benefits Schedule, O. Reg. 34/10 (e-Laws, version from July 1, 2026)",u:"https://www.ontario.ca/laws/regulation/100034"};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const OPT="the amount fixed by the optional benefit";

/* ---------- the zoomable map: one part per Part of the schedule (1000 wide picture) ---------- */
const MAP=[
 {id:"s2",t:"What changed in 2026",s:"s. 2",tone:"a",r:[20,100,470,300],one:"From July 1, 2026, Parts II, IV, V and VI are optional",
  keys:["III: mandatory","Renewal: same","In writing"],
  lines:[["Parts II, IV, V and VI must be offered as optional benefits in every policy made or renewed on or after July 1, 2026.","s. 2 (1.0.1)"],
   ["A renewal on or after July 1, 2026 keeps those benefits, in the amounts the policy had, unless the named insured and the insurer agree in writing to decline one or change its amount.","s. 2 (1.0.2)"],
   ["A policy made before July 1, 2026 can also be changed in writing on or after that date.","s. 2 (1.0.3)"],
   ["Optional benefits apply only to the named insured, the spouse, the dependants of either, and the drivers listed in the policy.","s. 2 (1.0.4)"],
   ["Covers accidents in Canada or the US, or on a ship sailing between their ports.","s. 2 (3)"],
   ["Paid by the insurer that is liable under s. 268 (2) of the Insurance Act.","s. 2 (4)"]]},
 {id:"p2",t:"Weekly benefits",s:"Part II, ss. 4-13",tone:"other",r:[510,100,470,300],one:"Optional: income replacement, non-earner, caregiver",
  keys:["IRB: 70%","Wait: 1 week","104 weeks"],
  lines:[["Income replacement: for a substantial inability to do the essential tasks of your job.","s. 6 (1)"],
   ["Not paid for the first week; after 104 weeks only for a complete inability to do any suitable job.","s. 6 (2)"],
   ["Weekly amount: the lesser of 70% of gross weekly income (less other income replacement assistance) and "+OPT+".","s. 7 (1), (2)"],
   ["After 104 weeks the 70% figure is at least $185.","s. 7 (2) 1 ii"],
   ["Non-earner: complete inability to carry on a normal life; not for the first 4 weeks, not before age 18, not more than 104 weeks after the accident.","s. 12 (1), (3)"],
   ["Caregiver: the unpaid primary caregiver who lived with the person in need of care; past 104 weeks only for a complete inability to carry on a normal life.","s. 13 (1), (4)"],
   ["Qualify for more than one of the three? You choose one, within 30 days.","OAP 1, 4.2.2"]]},
 {id:"p3",t:"Medical, rehab, care",s:"Part III, ss. 14-20",tone:"b",r:[20,420,470,650],one:"Mandatory: medical, rehabilitation, attendant care. Limits by injury:",keys:[],
  lines:[["Medical, rehabilitation and attendant care stay standard in every policy.","s. 2 (1.0.1); OAP 1, 4.1.1"],
   ["The limits include assessments, examinations and reports, except an insurer's s. 44 examination and the accountant's report.","s. 18 (5)"],
   ["Attendant care: an aide, an attendant or a long-term care facility. The monthly amount comes from the Assessment of Attendant Care Needs (Form 1).","s. 19 (1), (2)"],
   ["The insurer pays attendant care within 10 business days of getting a completed Form 1.","OAP 1, 4.2.1"]]},
 {id:"mi",t:"Minor injury",s:"s. 18 (1)",tone:"b",in:"p3",r:[44,570,205,205],one:"Medical and rehab together",keys:["$3,500 + HST"],
  lines:[["Medical and rehabilitation together: at most $3,500 plus HST for one accident, less what was paid under the Minor Injury Guideline.","s. 18 (1)"],
   ["The limit is lifted if a health practitioner gives compelling evidence of a documented pre-existing condition that would prevent maximal recovery under it.","s. 18 (2)"],
   ["With the optional para 3, 4 or 5 benefits, no attendant care is paid for a minor injury.","s. 28 (6)"]]},
 {id:"nc",t:"Not catastrophic",s:"s. 18 (3)(a)",tone:"b",in:"p3",r:[261,570,205,205],one:"Medical, rehab and care",keys:["$65,000 + HST","Care $3,000/month"],
  lines:[["Medical, rehabilitation and attendant care together: at most $65,000 plus HST for one accident.","s. 18 (3)(a)"],
   ["Attendant care: at most $3,000 a month plus HST.","s. 19 (3) 1 i"],
   ["Optional para 3 raises the total to $130,000 plus HST. Optional para 4: $1,000,000 plus HST, with no time limit.","s. 28 (1) 3, 4"]]},
 {id:"cat",t:"Catastrophic",s:"s. 18 (3)(b)",tone:"b",in:"p3",r:[44,787,205,205],one:"Medical, rehab and care",keys:["$1,000,000 + HST","Care $6,000/month"],
  lines:[["Medical, rehabilitation and attendant care together: at most $1,000,000 plus HST for one accident.","s. 18 (3)(b)"],
   ["Attendant care: at most $6,000 a month plus HST.","s. 19 (3) 1 ii"],
   ["Optional para 4: $2,000,000 plus HST. Optional para 5: another $1,000,000 plus HST (our reading, not stated in the regulation).","s. 28 (1) 4, 5"],
   ["No time limit.","s. 20 (2)(a)"]]},
 {id:"tl",t:"Time limit",s:"s. 20",tone:"b",in:"p3",r:[261,787,205,205],one:"Then nothing more",keys:["260 weeks","Child: to age 28","None if catastrophic"],
  lines:[["18 or older at the accident: nothing for expenses more than 260 weeks after the accident.","s. 20 (1)(a)"],
   ["Under 18 at the accident: nothing after the 28th birthday.","s. 20 (1)(b)"],
   ["No time limit for a catastrophic impairment, or for someone entitled to the optional para 4 or 5 benefit.","s. 20 (2)"]]},
 {id:"p4",t:"Other expenses",s:"Part IV, ss. 20.1-24",tone:"other",r:[510,420,470,300],one:"Optional: education, visitors, housekeeping, clothing",
  keys:["Visitors: 104 weeks","Housekeeping: 104 weeks"],
  lines:[["Every insurer must offer these four; the rules apply if they are bought.","s. 20.1 (1)"],
   ["Only for the named insured, the spouse, dependants and listed drivers. Buy them any time before an accident.","s. 20.1 (2), (3)"],
   ["Lost educational expenses: enrolled in a program and can't continue it.","s. 21"],
   ["Visitors: family members' visits during treatment or recovery, up to 104 weeks after the accident (no limit if catastrophic).","s. 22"],
   ["Housekeeping and home maintenance: up to 104 weeks after the disability starts (no limit if catastrophic).","s. 23"],
   ["Clothing worn in the accident, glasses, dentures, hearing aids, prostheses and other devices.","s. 24"],
   ["Each one: up to "+OPT+".","ss. 21-24"]]},
 {id:"p5",t:"Death and funeral",s:"Part V, ss. 26-27",tone:"other",r:[510,740,470,300],one:"Optional: payments to the family, and funeral costs",
  keys:["Death: 180 days","Or 156 weeks"],
  lines:[["Death benefit: death within 180 days of the accident, or within 156 weeks if continuously disabled until then.","s. 26 (1)"],
   ["Paid to the spouse, each dependant, supported former spouses and others, each in "+OPT+".","s. 26 (2)"],
   ["Nothing to someone who dies before the insured person or within 30 days after.","s. 26 (3)"],
   ["Funeral benefit: funeral expenses up to "+OPT+".","s. 27"]]},
 {id:"p6",t:"More optional cover",s:"Part VI, ss. 28-30",tone:"other",r:[510,1060,470,330],one:"Buy-ups for medical, rehab and attendant care, and more",
  keys:["Para 3: $130,000","Para 4: no time limit","Para 5: +$1,000,000"],
  lines:[["Para 3: up to $130,000 plus HST for a non-catastrophic impairment, instead of $65,000.","s. 28 (1) 3"],
   ["Para 4: no time limit; $1,000,000 plus HST if not catastrophic, $2,000,000 plus HST if catastrophic.","s. 28 (1) 4"],
   ["Para 5: an optional catastrophic impairment benefit of up to $1,000,000 plus HST.","s. 28 (1) 5"],
   ["Para 7: dependant care. Para 8: indexation.","s. 28 (1) 7, 8"],
   ["With para 4 or 5: attendant care up to $6,000 a month plus HST, and case manager services.","s. 28 (7)"],
   ["Only for the named insured, the spouse, dependants and listed drivers. Buy any time before an accident.","s. 28 (2), (3)"]]},
 {id:"p8",t:"Claims and deadlines",s:"ss. 32-34, 56",tone:"a",r:[20,1090,470,300],one:"How to apply, and the time limits",
  keys:["7 days","30 days","10 business days","2 years"],
  lines:[["Tell the insurer by the 7th day, or as soon as practicable after.","s. 32 (1)"],
   ["The insurer promptly sends the forms and explains the benefits.","s. 32 (2)"],
   ["Send the completed, signed application within 30 days of getting the forms.","s. 32 (5)"],
   ["Incomplete or unsigned: the insurer says what is missing within 10 business days.","s. 32 (6)"],
   ["Missed a time limit with a reasonable explanation: you keep the benefit.","s. 34"],
   ["A dispute must start within 2 years after the insurer refuses to pay.","s. 56"]]}
];

/* ---------- one card per benefit: who / wait / how long / most, each with its section ---------- */
const CARDS={
 II:[
  {id:"irb",n:"Income replacement (IRB)",rows:[
    ["Who","Can't do the essential tasks of their job or self-employment (a substantial inability).","s. 6 (1)"],
    ["Wait","The first week of the disability is not paid.","s. 6 (2)(a)"],
    ["How long","Up to 104 weeks. After that, only for a complete inability to do any job suited to their education, training or experience.","s. 6 (2)(b)"],
    ["Most","The lesser of 70% of gross weekly income (less other income replacement assistance) and "+OPT+". After 104 weeks the 70% figure is at least $185.","s. 7 (1), (2)"]],
   more:[["For someone who becomes entitled before their 65th birthday.","s. 7 (1)"],["Income earned after the accident while getting it: the insurer may deduct 70%.","s. 7 (3)"],["An accountant's report to work out income: paid by the insurer, up to $2,500 in total.","s. 7 (4), (5)"]]},
  {id:"neb",n:"Non-earner benefit",rows:[
    ["Who","A complete inability to carry on a normal life, within 104 weeks of the accident, and no IRB. Full-time students, and recent graduates not yet working in their field, also qualify.","s. 12 (1)"],
    ["Wait","Not for the first 4 weeks after the complete inability starts, and not before age 18.","s. 12 (3)(a), (b)"],
    ["How long","Not more than 104 weeks after the accident.","s. 12 (3)(c)"],
    ["Most",OPT[0].toUpperCase()+OPT.slice(1)+" each week, less other income replacement assistance.","s. 12 (2)"]],
   more:[["Not paid if the person chose IRB or caregiver instead.","s. 12 (3)(d)"]]},
  {id:"cgb",n:"Caregiver benefit",rows:[
    ["Who","At the accident: lived with a person in need of care and was their unpaid primary caregiver. Then, within 104 weeks, a substantial inability to give that care.","s. 13 (1)"],
    ["Wait","No waiting period in s. 13.","s. 13"],
    ["How long","104 weeks of disability; longer only for a complete inability to carry on a normal life.","s. 13 (4)"],
    ["Most","Reasonable and necessary expenses, up to "+OPT+" per week for the first person in need of care, and a further amount for each additional person.","s. 13 (2)"]],
   more:[["Not paid if the person chose IRB or non-earner instead.","s. 13 (3)"],["The current text asks only for an impairment, not a catastrophic one.","s. 13 (1)"]]}],
 III:[
  {id:"med",n:"Medical and rehabilitation",std:1,rows:[
    ["Who","Insured persons who sustain an impairment in the accident. Standard in every policy.","s. 2 (1.0.1); OAP 1, 4.1.1"],
    ["Wait","No waiting period in ss. 18-20. Under the Chief Executive Officer's guidelines, some treatment needs no prior approval or completed application.","OAP 1, 4.2.1"],
    ["How long","260 weeks after the accident (18 or older), or to the 28th birthday (under 18). No limit if catastrophic, or with para 4 or 5.","s. 20"],
    ["Most","Minor injury: $3,500 plus HST. Otherwise $65,000 plus HST, or $1,000,000 plus HST if catastrophic, with attendant care counted in.","s. 18 (1), (3)"]],
   more:[["A treatment and assessment plan from a regulated health professional is needed.","OAP 1, 4.2.1"],["The limits include assessments and reports, except the insurer's s. 44 exam and the accountant's report.","s. 18 (5)"]]},
  {id:"acb",n:"Attendant care",std:1,rows:[
    ["Who","Needs an aide, an attendant or a long-term care facility because of the accident.","s. 19 (1)"],
    ["Wait","Amount set by Form 1 (Assessment of Attendant Care Needs). Paid within 10 business days of a completed Form 1.","s. 19 (2); OAP 1, 4.2.1"],
    ["How long","Same as medical: 260 weeks, or to age 28 for a child; no limit if catastrophic or with para 4 or 5.","s. 20"],
    ["Most","$3,000 a month plus HST; $6,000 if catastrophic or with para 4 or 5. Inside the total limit.","s. 19 (3); s. 28 (7)"]],
   more:[["With para 3, 4 or 5: no attendant care for a minor injury.","s. 28 (6)"]]}],
 IV:[
  {id:"led",n:"Lost educational expenses",rows:[
    ["Who","Enrolled in elementary, secondary, post-secondary or continuing education, and can't continue because of the accident.","s. 21 (1)"],
    ["Wait","The insurer may ask for a disability certificate: give it within 15 business days. Nothing is paid until it is given.","s. 21 (2)-(4)"],
    ["Covers","Tuition, books, equipment or room and board paid before the accident, for the term or year they were enrolled in.","s. 21 (5)"],
    ["Most","Up to "+OPT+".","s. 21 (1)"]]},
  {id:"vis",n:"Expenses of visitors",rows:[
    ["Who","Visits during treatment or recovery by the spouse, children, grandchildren, parents, grandparents, brothers and sisters, someone who lived with them, or someone in a settled parent-child relationship.","s. 22 (1)"],
    ["Wait","No waiting period in s. 22.","s. 22"],
    ["How long","Expenses up to 104 weeks after the accident; no limit if catastrophic.","s. 22 (1), (2)"],
    ["Most","Reasonable and necessary expenses up to "+OPT+".","s. 22 (1)"]]},
  {id:"hhm",n:"Housekeeping and home maintenance",rows:[
    ["Who","A substantial inability to do the housekeeping and home maintenance they normally did before the accident.","s. 23 (1)"],
    ["Wait","No waiting period in s. 23.","s. 23"],
    ["How long","Not more than 104 weeks after the disability starts, unless catastrophic.","s. 23 (2)"],
    ["Most","Reasonable and necessary extra expenses, up to "+OPT+".","s. 23 (1)"]]},
  {id:"clo",n:"Clothing, glasses, hearing aids",rows:[
    ["Who","Clothing worn in the accident; prescription eyewear, dentures, hearing aids, prostheses and other medical or dental devices, lost or damaged.","s. 24"],
    ["Wait","No waiting period in s. 24.","s. 24"],
    ["Covers","Repairing or replacing those items.","s. 24"],
    ["Most","Reasonable cost to repair or replace, up to "+OPT+".","s. 24"]]}],
 V:[
  {id:"dth",n:"Death benefit",rows:[
    ["Who","The insured person dies because of the accident: within 180 days, or within 156 weeks if continuously disabled until then.","s. 26 (1)"],
    ["Survival","Nothing to a person who dies before the insured person or within 30 days after.","s. 26 (3)"],
    ["Paid to","The spouse, each dependant and supported person, supported former spouses, and a person the insured depended on. Two spouses split equally.","s. 26 (2), (4)"],
    ["Most","Each payment is "+OPT+".","s. 26 (2)"]]},
  {id:"fun",n:"Funeral benefit",rows:[
    ["Who","The insured person dies because of the accident.","s. 27 (1)"],
    ["Wait","No waiting period in s. 27.","s. 27"],
    ["Covers","Funeral expenses incurred.","s. 27 (2)"],
    ["Most","Up to "+OPT+".","s. 27 (2)"]]}]
};
const PARA=[
 ["Para 3","$130,000 + HST","Medical, rehabilitation and attendant care for a non-catastrophic impairment, instead of $65,000.","s. 28 (1) 3"],
 ["Para 4","$1,000,000 or $2,000,000 + HST","Instead of the s. 18 (3) limit, with no time limit: $1,000,000 if not catastrophic, $2,000,000 if catastrophic.","s. 28 (1) 4"],
 ["Para 5","+$1,000,000 + HST","An optional catastrophic impairment benefit for medical, rehabilitation and attendant care.","s. 28 (1) 5"],
 ["Para 7","Dependant care","An optional dependant care benefit.","s. 28 (1) 7; s. 29"],
 ["Para 8","Indexation","An optional indexation benefit.","s. 28 (1) 8; s. 30"],
 ["Other","CEO-approved","An optional benefit not on this list, approved by FSRA's Chief Executive Officer.","s. 28 (1.1)"]];
const PARA_RULES=[["Only for the named insured, the spouse, dependants and listed drivers.","s. 28 (2)"],["Can be bought any time before an accident.","s. 28 (3)"],["The insurer issues an endorsement in the approved form.","s. 28 (4)"],["Paras 3, 4, 5: no attendant care for a minor injury.","s. 28 (6)"],["Paras 4, 5: attendant care up to $6,000 a month plus HST, and case manager services.","s. 28 (7)"]];
const LIMITS43=["knew, or should have known, they drove without insurance","drove while not authorized by law to drive","drove a car they were specifically excluded from driving under the policy","knowingly drove, or should have known the car was driven, without the owner's consent","made or knew of a material misrepresentation that got the policy issued","on purpose didn't tell the insurer of significant changes (1.4.1)","were convicted of a criminal offence involving driving a car"];

/* ---------- "Remember" chips ---------- */
const MEM=[
 ["Deadlines",[["7 days","tell the insurer","s. 32 (1)"],["30 days","send the application, after you get the forms","s. 32 (5)"],["10 business days","insurer says what's missing","s. 32 (6)"],["15 business days","give a disability certificate (education)","s. 21"],["30 days","choose IRB, non-earner or caregiver","OAP 1, 4.2.2"],["2 years","to start a dispute after a refusal","s. 56"]]],
 ["Weeks",[["1 week","IRB: not paid","s. 6 (2)(a)"],["4 weeks","non-earner: not paid","s. 12 (3)(a)"],["104 weeks","IRB, non-earner, caregiver, visitors, housekeeping","ss. 6, 12, 13, 22, 23"],["180 days","death benefit window","s. 26 (1)(a)"],["156 weeks","death, if continuously disabled","s. 26 (1)(b)"],["260 weeks","medical, rehab, attendant care (adult)","s. 20 (1)(a)"],["Age 28","same, for a child under 18","s. 20 (1)(b)"],["Age 18","non-earner can start","s. 12 (3)(b)"]]],
 ["Dollars and %",[["70%","of gross weekly income (IRB)","s. 7 (2)"],["$185","a week, IRB floor after 104 weeks","s. 7 (2) 1 ii"],["$3,500","minor injury, plus HST","s. 18 (1)"],["$65,000","not catastrophic, plus HST","s. 18 (3)(a)"],["$1,000,000","catastrophic, plus HST","s. 18 (3)(b)"],["$130,000","optional para 3, plus HST","s. 28 (1) 3"],["$2,000,000","catastrophic with para 4, plus HST (with para 5: our reading)","s. 28 (1) 4, 5"],["$3,000 / $6,000","attendant care a month, plus HST","s. 19 (3); s. 28 (7)"],["$2,500","accountant's reports, in total","s. 7 (5)"]]],
 ["Dates",[["July 1, 2026","Parts II, IV, V, VI become optional","s. 2 (1.0.1)"]]]];

/* ---------- step-by-step animations (XPL.mount) ---------- */
const PB=()=>({kind:"box",w:110,h:28,tone:"plain"});
const COL=(x,lab,tones,cap)=>{const o={},names=["II","III","IV","V","VI"];names.forEach((p,i)=>{o[(cap||"o")+p]=[x,78+i*32,lab?lab[i]:"Part "+p,tones?tones[i]:"plain"]});return o};
const X_RENEW={id:"lw-sabs-renew",title:"A renewal after July 1, 2026",
 height:240,
 parts:Object.assign({head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},cA:{kind:"text",size:"s"},cB:{kind:"text",size:"s"},cC:{kind:"text",size:"s"},
  ar1:{kind:"text",size:"l"},ar2:{kind:"text",size:"l"},pen:{kind:"box",w:110,h:28,tone:"a"},
  p1:{kind:"person",tone:"b"},p2:{kind:"person",tone:"b"},p3:{kind:"person",tone:"b"},p4:{kind:"person",tone:"b"},
  n1:{kind:"text",size:"s"},n2:{kind:"text",size:"s"},n3:{kind:"text",size:"s"},n4:{kind:"text",size:"s"},m1:{kind:"text",size:"s"},m4:{kind:"text",size:"s"},
  big:{kind:"box",w:240,h:44,tone:"b"},low:{kind:"text",size:"s"}},
  ...["o","r","c"].map(c=>Object.fromEntries(["II","III","IV","V","VI"].map(p=>[c+p,PB()])))),
 steps:[]};
(function(){const T5=["other","b","other","other","other"],S=X_RENEW.steps;
 S.push({say:"Before July 1, 2026, a policy carried all the accident benefit Parts, with the amounts it had.",
  on:Object.assign({head:[180,24,"Before July 1, 2026"],cA:[60,52,"Your policy"]},COL(60))});
 S.push({say:"From July 1, 2026, Parts II, IV, V and VI are optional benefits. Part III, medical, rehabilitation and attendant care, stays in every policy. Section 2 (1.0.1).",
  on:Object.assign({head:[180,24,"From July 1, 2026"],cA:[60,52,"Your policy"],sub:[180,236,"teal: mandatory · orange: optional"]},COL(60,null,T5))});
 S.push({say:"The policy renews after July 1, 2026, and nobody signs anything. The optional Parts carry on in the same amounts as before. Section 2 (1.0.2).",
  on:Object.assign({head:[180,24,"Renewal: same"],cA:[60,52,"Old policy"],cB:[180,52,"Renewal"],ar1:[120,145,"→"]},COL(60,null,T5),COL(180,["II: same","III","IV: same","V: same","VI: same"],T5,"r"))});
 S.push({say:"They change only when the named insured and the insurer agree in writing, to decline a benefit or to change its amount. Section 2 (1.0.2).",
  on:Object.assign({head:[180,24,"Change: in writing"],cA:[60,52,"Old policy"],cB:[180,52,"Renewal"],cC:[300,52,"Agreed"],ar1:[120,145,"→"],ar2:[240,145,"→"],pen:[300,78,"In writing"]},COL(60,null,T5),COL(180,["II: same","III","IV: same","V: same","VI: same"],T5,"r"))});
 S.push({say:"An illustration: they agree in writing to decline Part V. From then on, Part V is gone and the rest stay as they were.",
  on:Object.assign({head:[180,24,"Illustration"],cA:[60,52,"Old policy"],cB:[180,52,"Renewal"],cC:[300,52,"Agreed"],ar1:[120,145,"→"],ar2:[240,145,"→"]},COL(60,null,T5),COL(180,["II: same","III","IV: same","V: same","VI: same"],T5,"r"),COL(300,["II: same","III","IV: same","V: declined","VI: same"],["other","b","other","plain","other"],"c"))});
 S.push({say:"A policy that started before July 1, 2026 can also be changed in writing on or after that date. Section 2 (1.0.3).",
  on:Object.assign({head:[180,24,"Older policy too"],cA:[60,52,"Before 2026"],cC:[300,52,"Agreed"],ar2:[180,145,"→"],pen:[180,110,"In writing"]},COL(60,null,T5),COL(300,["II","III","IV","V","VI"],T5,"c"))});
 S.push({say:"The optional benefits apply only to four groups: the named insured, the spouse, the dependants, and the drivers listed in the policy. Section 2 (1.0.4).",
  on:{head:[180,24,"Optional: only these"],p1:[45,110],p2:[135,110],p3:[225,110],p4:[315,110],n1:[45,160,"Named"],m1:[45,180,"insured"],n2:[135,160,"Spouse"],n3:[225,160,"Dependants"],n4:[315,160,"Listed"],m4:[315,180,"drivers"]}});
 S.push({say:"Part III is different. Medical, rehabilitation and attendant care stay standard benefits for insured persons. OAP 1, section 4.1.1.",
  on:{head:[180,24,"Part III: standard"],big:[180,110,"Part III"],sub:[180,156,"medical · rehabilitation"],low:[180,178,"attendant care"]}})})();
X_RENEW.note="Part V in step 5 is only an illustration of the rule.";
X_RENEW.source=SRC;

const X_DEAD={id:"lw-sabs-deadlines",title:"Claim deadlines, step by step",height:210,
 parts:{head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},axis:{kind:"box",w:330,h:6,tone:"plain"},
  d0:{kind:"box",w:14,h:28,tone:"a"},d1:{kind:"box",w:14,h:28,tone:"b"},d2:{kind:"box",w:14,h:28,tone:"plain"},d3:{kind:"box",w:14,h:28,tone:"b"},d4:{kind:"box",w:14,h:28,tone:"other"},d5:{kind:"box",w:14,h:28,tone:"a"},
  l0:{kind:"text",size:"s"},l1:{kind:"text",size:"s"},l2:{kind:"text",size:"s"},l3:{kind:"text",size:"s"},l4:{kind:"text",size:"s"},l5:{kind:"text",size:"s"},
  ok:{kind:"box",w:200,h:34,tone:"b"},late:{kind:"box",w:200,h:34,tone:"other"},hit:{kind:"burst"},foot:{kind:"text",size:"s"}},
 steps:[]};
(function(){const S=X_DEAD.steps,xs=[30,90,150,210,270,330],labs=["Day 0","Day 7","Forms","+30 d","+10 b.d.","2 years"];
 const upto=n=>{const o={axis:[180,130]};for(let i=0;i<=n;i++){o["d"+i]=[xs[i],130];o["l"+i]=[xs[i],166,labs[i]]}return o};
 const st=(n,say,h,s,extra)=>S.push({say,on:Object.assign(upto(n),{head:[180,28,h],sub:[180,56,s]},extra||{})});
 st(0,"Day 0: the accident happens.","Day 0: accident","the clock starts");
 st(1,"Tell the insurer you will apply, by the 7th day, or as soon as practicable after that. Section 32 (1).","By day 7: tell them","or as soon as practicable · s. 32 (1)");
 st(2,"The insurer promptly sends the application forms, a written explanation of the benefits, and help to apply. Section 32 (2).","Insurer: the forms","promptly · s. 32 (2)");
 st(3,"Send the completed and signed application within 30 days after you get the forms. Section 32 (5).","30 days to apply","after you get the forms · s. 32 (5)");
 st(4,"Something missing or not signed? The insurer tells you what, within 10 business days. Nothing is paid until it is fixed. Section 32 (6) and (8).","10 business days","insurer: what is missing · s. 32 (6)");
 S.push({say:"Late? A person who misses a time limit keeps the benefit if they have a reasonable explanation. Section 34.",
  on:Object.assign(upto(4),{head:[180,28,"Late, good reason"],ok:[180,96,"Benefit kept"],sub:[180,56,"reasonable explanation · s. 34"]})});
 S.push({say:"Late notice without a reasonable explanation: the insurer may wait to decide and pay until 45 days after the complete application, or 10 business days after you answer its request, whichever is later. Section 32 (10).",
  on:Object.assign(upto(4),{head:[180,28,"No good reason"],late:[180,96,"Payment may wait"],sub:[180,56,"45 days or 10 b.d. · s. 32 (10)"]})});
 st(5,"The insurer refuses to pay. You have 2 years from the refusal to start a dispute. Section 56.","2 years to dispute","after the insurer refuses · s. 56",{hit:[330,104]})})();
X_DEAD.note="Day marks are in order, not to scale. b.d. = business days.";X_DEAD.source=SRC;

const wx=w=>20+w*1.25;  // weeks to picture x: 0 → 20, 260 → 345
const BAR=(a,b,tone)=>({kind:"box",w:Math.max(8,(b-a)*1.25),h:24,tone});
const bx=(a,b)=>Math.max(8,(b-a)*1.25)/2+wx(a);
const X_WEEKS={id:"lw-sabs-weeks",title:"The weeks that matter",height:210,
 parts:{head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},axis:{kind:"box",w:325,h:6,tone:"plain"},
  t0:{kind:"text",size:"s"},t104:{kind:"text",size:"s"},t156:{kind:"text",size:"s"},t260:{kind:"text",size:"s"},
  wk1:BAR(0,1,"other"),irb:BAR(1,104,"b"),irb2:BAR(104,260,"plain"),new4:BAR(0,4,"other"),neb:BAR(4,104,"b"),
  c104:BAR(0,104,"other"),d180:BAR(0,180/7,"a"),d156:BAR(0,156,"a"),m260:BAR(0,260,"b"),
  la:{kind:"text",size:"s"},lb:{kind:"text",size:"s"}},
 steps:[]};
(function(){const S=X_WEEKS.steps,base={axis:[182.5,160],t0:[wx(0),186,"0"],t104:[wx(104),186,"104"],t156:[wx(156),186,"156"],t260:[wx(260)-6,186,"260"]};
 const st=(say,h,s,on)=>S.push({say,on:Object.assign({},base,{head:[180,26,h],sub:[180,52,s]},on||{})});
 st("Count the weeks after the accident, from 0 to 260. The marks are 104, 156 and 260 weeks.","Count the weeks","0 to 260 weeks after the accident");
 st("Income replacement: the first week of the disability is not paid. Section 6 (2)(a).","IRB: week 1 unpaid","s. 6 (2)(a)",{wk1:[bx(0,1),100,""],la:[90,132,"week 1: no IRB"]});
 st("Then it is paid for up to 104 weeks. After that, only for a complete inability to do any job suited to the person. Section 6 (2)(b).","IRB: 104 weeks","then only complete inability · s. 6 (2)",{wk1:[bx(0,1),100,""],irb:[bx(1,104),100,"IRB"],irb2:[bx(104,260),100,"complete inability"]});
 st("Non-earner: nothing for the first 4 weeks after the complete inability starts, and nothing more than 104 weeks after the accident. Section 12 (3).","Non-earner","4-week wait, 104 weeks · s. 12 (3)",{new4:[bx(0,4),100,""],neb:[bx(4,104),100,"non-earner"],la:[90,132,"first 4 weeks: not paid"]});
 st("Visitors and housekeeping stop at 104 weeks unless the impairment is catastrophic (sections 22 (2) and 23 (2)). Caregiver stops at 104 weeks unless there is a complete inability to carry on a normal life (section 13 (4)).","104 weeks","caregiver · visitors · housekeeping",{c104:[bx(0,104),100,"104 weeks"],la:[90,132,"longer: see each rule"]});
 st("Death benefit: the person dies within 180 days of the accident, or within 156 weeks if continuously disabled until then. Section 26 (1).","Death benefit","s. 26 (1)",{d180:[bx(0,180/7),84,""],la:[120,84,"180 days"],d156:[bx(0,156),116,"156 weeks"],lb:[290,116,"if disabled"]});
 st("Medical, rehabilitation and attendant care: expenses up to 260 weeks after the accident, for someone 18 or older at the accident. Section 20 (1)(a).","260 weeks","medical, rehab, care · s. 20 (1)",{m260:[bx(0,260),100,"260 weeks"]});
 st("Under 18 at the accident: until the 28th birthday instead. And no time limit at all if catastrophic, or with the optional para 4 or 5 benefit. Section 20.","Child: to age 28","s. 20 (1)(b), (2)",{m260:[bx(0,260),100,"no limit if catastrophic"],la:[180,132,"child: to the 28th birthday"]})})();
X_WEEKS.note="Bars are to scale: one picture of 260 weeks. 180 days is about 26 weeks.";X_WEEKS.source=SRC;

/* ---------- practice questions ---------- */
const Q={
 renew:{q:"A policy renews on August 1, 2026. The named insured signs nothing about accident benefits. What happens to the optional income replacement benefit the policy had?",
  o:["It ends: Part II is optional now","It continues, in the amount the policy had before","It drops to the lowest amount","It continues only if the broker sends a notice"],a:1,
  yes:"Right: it continues in the same amount.",no:"Not yet. Try again, or look at the steps.",
  steps:["Part II became optional from July 1, 2026 (<b>s. 2 (1.0.1)</b>).","On a renewal, the old Parts II, IV, V and VI are <b>deemed to continue</b> in the amounts previously payable (<b>s. 2 (1.0.2)</b>).","They change only if the named insured and the insurer <b>agree in writing</b> (<b>s. 2 (1.0.2)</b>)."]},
 who:{q:"Your policy has the optional income replacement benefit. Who can NOT claim that optional benefit under your policy?",
  o:["Your spouse","Your dependent child","A driver listed on your policy","A friend riding as your passenger"],a:3,
  yes:"Right: the friend is not in the four groups.",no:"Not yet. Try again, or look at the steps.",
  steps:["Optional benefits in Parts II, IV, V and VI apply only to four groups (<b>s. 2 (1.0.4)</b>).","The named insured, the spouse, the dependants of either, and drivers listed in the policy.","A friend riding along is in none of them, so your policy's optional benefits don't apply to the friend."]},
 floor:{q:"Illustration: after 104 weeks, a person still has a complete inability to do any suitable job. 70% of their gross weekly income is $140. Their policy's weekly maximum is higher. What is the weekly base amount?",
  o:["$0: IRB ends at 104 weeks","$70","$140","$185"],a:3,
  yes:"Right: $185.",no:"Not yet. Try again, or look at the steps.",
  steps:["After 104 weeks, IRB continues only for a complete inability to do any suitable job (<b>s. 6 (2)(b)</b>). Here there is one.","After the first 104 weeks the base is the <b>greater</b> of the 70% figure and <b>$185</b> (<b>s. 7 (2) 1 ii</b>).","$185 is more than $140. Then the person gets the lesser of that and the policy's maximum (<b>s. 7 (1)</b>)."]},
 neb:{q:"A 17-year-old full-time student has a complete inability to carry on a normal life after an accident. The policy has the optional non-earner benefit. Which is true?",
  o:["It starts after 1 week","Students can't get it","Nothing is paid before age 18, nor in the first 4 weeks","It is paid for as long as the inability lasts"],a:2,
  yes:"Right.",no:"Not yet. Try again, or look at the steps.",
  steps:["A full-time student can qualify (<b>s. 12 (1) 2 i</b>).","Not paid for the first <b>4 weeks</b> after the complete inability starts (<b>s. 12 (3)(a)</b>), and not before <b>age 18</b> (<b>s. 12 (3)(b)</b>).","Never more than <b>104 weeks</b> after the accident (<b>s. 12 (3)(c)</b>)."]},
 para3:{q:"Not a minor injury, not catastrophic. The policy has the optional para 3 benefit. What is the most for medical, rehabilitation and attendant care together?",
  o:["$3,500 plus HST","$65,000 plus HST","$130,000 plus HST","$1,000,000 plus HST"],a:2,
  yes:"Right: $130,000 plus HST.",no:"Not yet. Try again, or look at the steps.",
  steps:["Without options: <b>$65,000</b> plus HST (<b>s. 18 (3)(a)</b>).","Para 3 replaces it with up to <b>$130,000</b> plus HST for a non-catastrophic impairment (<b>s. 28 (1) 3</b>).","Attendant care inside it is still at most $3,000 a month plus HST (<b>s. 19 (3) 2</b>)."]},
 ac:{q:"Not catastrophic, and the policy has the optional para 4 benefit. What is the most attendant care a month?",
  o:["$3,000 plus HST","$6,000 plus HST","$65,000 plus HST","No monthly limit"],a:1,
  yes:"Right: $6,000 a month plus HST.",no:"Not yet. Try again, or look at the steps.",
  steps:["Without para 4 or 5: <b>$3,000</b> a month plus HST if not catastrophic (<b>s. 19 (3) 1 i</b>).","With para 4 or 5, the s. 28 (7) limit applies (<b>s. 19 (3) 3</b>).","<b>s. 28 (7)(a)</b>: <b>$6,000</b> a month plus HST."]},
 child:{q:"A child is 12 at the time of the accident. Not catastrophic, no optional benefits. Until when can medical and rehabilitation expenses be paid?",
  o:["260 weeks after the accident","104 weeks after the accident","Until the 28th birthday","No time limit"],a:2,
  yes:"Right: until the 28th birthday.",no:"Not yet. Try again, or look at the steps.",
  steps:["18 or older at the accident: <b>260 weeks</b> (<b>s. 20 (1)(a)</b>).","Under 18 at the accident: until the <b>28th birthday</b> (<b>s. 20 (1)(b)</b>).","No time limit only if catastrophic, or with optional para 4 or 5 (<b>s. 20 (2)</b>)."]},
 death:{q:"After an accident, a person is continuously disabled and dies 200 days later. The policy has the optional death benefit. Can it be paid?",
  o:["No: only within 180 days","Yes: within 156 weeks if continuously disabled","No: only within 104 weeks","Only the funeral benefit"],a:1,
  yes:"Right.",no:"Not yet. Try again, or look at the steps.",
  steps:["Death within <b>180 days</b> of the accident qualifies (<b>s. 26 (1)(a)</b>).","Or within <b>156 weeks</b>, if the person was continuously disabled during that time (<b>s. 26 (1)(b)</b>).","200 days is inside 156 weeks, and the person was continuously disabled."]},
 late:{q:"A person tells the insurer about the accident on day 20. The insurer accepts they had a reasonable explanation for the delay. What happens?",
  o:["They lose the benefits: notice was due in 7 days","They keep the right to the benefits","They keep only Part III","They must start a dispute within 2 years"],a:1,
  yes:"Right: a reasonable explanation saves the claim.",no:"Not yet. Try again, or look at the steps.",
  steps:["Notice is due by the <b>7th day</b>, or as soon as practicable after (<b>s. 32 (1)</b>).","Missing a time limit doesn't take a benefit away when there is a <b>reasonable explanation</b> (<b>s. 34</b>).","Without one, the insurer may delay deciding and paying (<b>s. 32 (10)</b>)."]},
 dispute:{q:"The insurer refuses to pay a benefit. How long does the person have to start a dispute?",
  o:["30 days","90 days","1 year","2 years after the refusal"],a:3,
  yes:"Right: 2 years.",no:"Not yet. Try again, or look at the steps.",
  steps:["A dispute must be <b>started within two years</b> after the insurer's refusal to pay (<b>s. 56</b>).","Other numbers to keep apart: notice by day <b>7</b>, application within <b>30 days</b> of the forms (<b>s. 32 (1), (5)</b>)."]}
};

/* ---------- styles (page variables only) ---------- */
const CSS=`
.${P}root{display:flex;flex-direction:column;gap:22px}
.${P}root :is(button,input,a,[tabindex]):focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.${P}nav{display:flex;flex-wrap:wrap;gap:6px}
.${P}jb{min-height:44px;padding:6px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:600 15px var(--body);cursor:pointer}
.${P}sec{display:flex;flex-direction:column;gap:12px;scroll-margin-top:calc(var(--navh,110px) + 10px)}
.${P}h{display:flex;gap:12px;align-items:center;margin:0}
.${P}pn{flex:0 0 auto;min-width:48px;height:48px;padding:0 8px;border-radius:12px;display:grid;place-items:center;font:800 18px var(--display);color:var(--card);background:var(--c-auto)}
.${P}pn.std{background:var(--c-hab)} .${P}pn.gen{background:var(--c-com)}
.${P}ht{display:flex;flex-direction:column;gap:2px;min-width:0} .${P}ht b{font:800 20px var(--display)} .${P}ht span{font:600 13px var(--mono);color:var(--muted)}
.${P}badge{display:inline-block;font:700 12px var(--mono);padding:2px 8px;border-radius:999px;vertical-align:middle;white-space:nowrap}
.${P}badge.opt{background:var(--warn-soft);color:var(--warn)} .${P}badge.std{background:var(--ok-soft);color:var(--ok)}
.${P}s{font:600 12.5px var(--mono);color:var(--muted);white-space:nowrap;background:var(--paper);border:1px solid var(--line);border-radius:5px;padding:0 5px;margin-left:4px}
.${P}lead{margin:0;font-size:16px;max-width:65ch}
.${P}big{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px}
.${P}pt{background:var(--card);border:1px solid var(--line);border-top:6px solid var(--c-auto);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:4px}
.${P}pt.std{border-top-color:var(--c-hab);background:var(--ok-soft)} .${P}pt b{font:800 17px var(--display)} .${P}pt span{font-size:14px}
.${P}who{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.${P}who b{font-weight:700;margin-right:4px} .${P}who span{border:1px solid var(--c-auto);border-radius:999px;padding:4px 12px;font-weight:600;font-size:15px}
.${P}cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:10px}
.${P}card{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--c-auto);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;scroll-margin-top:calc(var(--navh,110px) + 10px)}
.${P}card.std{border-left-color:var(--c-hab)}
.${P}card h4{margin:0;font:700 17px var(--display);display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.${P}rows{margin:0;display:flex;flex-direction:column;gap:6px}
.${P}row{display:grid;grid-template-columns:5.6em minmax(0,1fr);gap:8px;font-size:15px;line-height:1.4}
.${P}row dt{font:700 12.5px var(--mono);color:var(--muted);text-transform:uppercase;padding-top:2px}
.${P}row dd{margin:0}
.${P}row.max dd{font-weight:600}
.${P}more{margin:0;padding-left:18px;font-size:14px;color:var(--muted);display:flex;flex-direction:column;gap:2px}
.${P}mem{display:flex;flex-direction:column;gap:10px}
.${P}memg{display:flex;flex-direction:column;gap:6px} .${P}memg > b{font:700 14px var(--mono);color:var(--muted);text-transform:uppercase}
.${P}chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:8px}
.${P}chip{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}
.${P}chip b{font:800 21px var(--display);color:var(--accent);line-height:1.15} .${P}chip span{font-size:14px} .${P}chip i{font:600 12px var(--mono);font-style:normal;color:var(--muted)}
.${P}tool{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px}
.${P}tool h4{margin:0;font:700 17px var(--display)} .${P}tool p{margin:0}
.${P}out{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:8px}
.${P}tile{border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--paper);display:flex;flex-direction:column;gap:2px}
.${P}tile small{font:600 12.5px var(--mono);color:var(--muted);text-transform:uppercase} .${P}tile b{font:800 22px var(--display);line-height:1.2} .${P}tile span{font-size:14px}
.${P}lad{list-style:none;margin:0;padding:0;display:flex;flex-direction:column-reverse;gap:4px}
.${P}lad li{display:flex;justify-content:space-between;gap:8px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--paper);font-size:15px}
.${P}lad li b{font-family:var(--display)} .${P}lad li.on{background:var(--accent);border-color:var(--accent);color:var(--card)} .${P}lad li.on .${P}s{color:var(--ink)}
.${P}why{margin:0;padding-left:20px;font-size:15px;display:flex;flex-direction:column;gap:3px}
.${P}grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}
.${P}fld{display:flex;flex-direction:column;gap:4px;font-weight:600;font-size:15px}
.${P}fld input{font:inherit;font-weight:400;min-height:44px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);width:100%;box-sizing:border-box}
.${P}fld small{font-weight:400;color:var(--muted)}
.${P}wk{position:relative;display:flex;height:26px;border-radius:6px;overflow:hidden;border:1px solid var(--line);background:var(--paper)}
.${P}wk i{display:block;height:100%} .${P}wk .u{background:var(--bad-soft)} .${P}wk .p{background:var(--c-hab)} .${P}wk .c{background:repeating-linear-gradient(45deg,var(--line) 0 4px,transparent 4px 8px)}
.${P}wk em{position:absolute;top:-2px;bottom:-2px;width:4px;margin-left:-2px;background:var(--ink);border-radius:2px}
.${P}wkl{display:flex;justify-content:space-between;font:600 12.5px var(--mono);color:var(--muted)}
.${P}res{font-size:16px} .${P}res b.n{font:800 30px var(--display);display:block;color:var(--accent)} .${P}res.no b.n{color:var(--bad)}
.${P}paras{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:8px}
.${P}para{border:1px solid var(--line);border-top:5px solid var(--c-auto);border-radius:10px;padding:10px;background:var(--card);display:flex;flex-direction:column;gap:3px;font-size:14.5px}
.${P}para small{font:700 12.5px var(--mono);color:var(--muted)} .${P}para b{font:800 18px var(--display)}
.${P}note{margin:0;font-size:14px;color:var(--muted)}
.${P}box{background:var(--warn-soft);border-radius:10px;padding:10px 12px} .${P}box ul{margin:6px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:2px} .${P}box p{margin:0;font-weight:700}
.${P}qz{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:0 14px 14px}
.${P}qz .xquiz{border-top:0}
@media (prefers-reduced-motion:no-preference){.${P}lad li{transition:background .25s ease,color .25s ease} .${P}wk em{transition:left .2s ease}}
`;

/* ---------- small builders ---------- */
const LAB={Who:"Who qualifies",Wait:"Waiting",Most:"Maximum"};
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const sec=s=>`<span class="${P}s" data-noabbr>${esc(s)}</span>`;
function head(id,num,title,sub,kind){
 const d=el("section",P+"sec");d.id=P+id;
 d.innerHTML=`<h3 class="${P}h"><span class="${P}pn ${kind==="std"?"std":kind==="gen"?"gen":""}" aria-hidden="true">${esc(num)}</span><span class="${P}ht"><b>${esc(title)} ${kind==="std"?`<span class="${P}badge std">mandatory</span>`:kind==="opt"?`<span class="${P}badge opt">optional</span>`:""}</b><span>${esc(sub)}</span></span></h3>`;
 return d}
function cards(list){
 const g=el("div",P+"cards");
 list.forEach(c=>{const d=el("article",P+"card"+(c.std?" std":""));d.id=P+"c-"+c.id;
  d.innerHTML=`<h4>${esc(c.n)} <span class="${P}badge ${c.std?"std":"opt"}">${c.std?"mandatory":"optional"}</span></h4>
<dl class="${P}rows">${c.rows.map(([k,v,s],i)=>`<div class="${P}row${i===3?" max":""}"><dt>${LAB[k]||k}</dt><dd>${esc(v)} ${sec(s)}</dd></div>`).join("")}</dl>
${c.more?`<ul class="${P}more">${c.more.map(([t,s])=>`<li>${esc(t)} ${sec(s)}</li>`).join("")}</ul>`:""}`;
  g.appendChild(d)});
 return g}
function quiz(host,q){const b=el("div",P+"qz");host.appendChild(b);XPL.quiz(b,q)}
function anim(host,x){const h=el("div");host.appendChild(h);XPL.mount(h,x)}

/* ---------- tool 1: medical, rehabilitation and attendant care limits ---------- */
function limitTool(box){
 const d=el("div",P+"tool");d.id=P+"limits";const nm=P+Math.random().toString(36).slice(2,7);
 const seg=(n,legend,opts,on)=>`<fieldset class="xseg"><legend>${legend}</legend><div>${opts.map(([v,t])=>`<label><input type="radio" name="${nm+n}" value="${v}"${v===on?" checked":""}><span>${t}</span></label>`).join("")}</div></fieldset>`;
 d.innerHTML=`<h4>Try it: what is the limit?</h4>
<p class="xhint">Pick the injury and the optional benefit bought under s. 28 (1). Every amount is plus HST.</p>
${seg("i","The injury",[["minor","Minor injury"],["nc","Not catastrophic"],["cat","Catastrophic"]],"nc")}
${seg("o","Optional benefit bought (s. 28 (1))",[["0","None"],["3","Para 3"],["4","Para 4"],["5","Para 5"]],"0")}
<div class="xchk"><label><input type="checkbox" data-i="kid"><span>Under 18 at the accident</span></label><label><input type="checkbox" data-i="pre"><span>Minor injury, but a documented pre-existing condition (s. 18 (2))</span></label></div>
<div class="${P}out" aria-live="polite">
 <div class="${P}tile"><small>Total limit, one accident</small><b data-o="tot"></b><span data-o="tots"></span></div>
 <div class="${P}tile"><small>Attendant care a month</small><b data-o="ac"></b><span data-o="acs"></span></div>
 <div class="${P}tile"><small>Time limit</small><b data-o="tl"></b><span data-o="tls"></span></div></div>
<ol class="${P}lad" aria-label="The limits, from lowest to highest">
 <li data-l="3500"><span>Minor injury ${sec("s. 18 (1)")}</span><b>$3,500</b></li>
 <li data-l="65000"><span>Not catastrophic ${sec("s. 18 (3)(a)")}</span><b>$65,000</b></li>
 <li data-l="130000"><span>Not catastrophic + para 3 ${sec("s. 28 (1) 3")}</span><b>$130,000</b></li>
 <li data-l="1000000"><span>Catastrophic, or not catastrophic + para 4 ${sec("s. 18 (3)(b); 28 (1) 4 i")}</span><b>$1,000,000</b></li>
 <li data-l="2000000"><span>Catastrophic + para 4, or + para 5 on top of $1,000,000 (para 5 total: our reading) ${sec("s. 28 (1) 4 ii, 5")}</span><b>$2,000,000</b></li></ol>
<ul class="${P}why" aria-live="polite"></ul>`;
 const q=s=>d.querySelector(s),kid=q('[data-i="kid"]'),pre=q('[data-i="pre"]');
 function upd(){
  let inj=q(`[name="${nm}i"]:checked`).value;const o=q(`[name="${nm}o"]:checked`).value,why=[];
  pre.disabled=inj!=="minor";if(inj!=="minor")pre.checked=false;
  if(inj==="minor"&&pre.checked){inj="nc";why.push(`A health practitioner's compelling evidence of a documented pre-existing condition lifts the minor injury limit, so the next limit up applies ${sec("s. 18 (2)")}`)}
  let tot,tots,ac,acs,tl,tls,lvl;
  if(inj==="minor"){tot=3500;lvl=3500;tots="medical and rehabilitation, less what the Minor Injury Guideline paid";
   why.push(`Minor injury: medical and rehabilitation together, at most $3,500 plus HST ${sec("s. 18 (1)")}`);
   if(o!=="0")why.push(`Paras 3, 4 and 5 modify the s. 18 (3) limits ${sec("s. 18 (4)")}; the minor injury limit is in s. 18 (1)`);
   ac=o==="0"?"Not stated":"None";acs=o==="0"?"s. 18 (1) covers medical and rehabilitation":"no attendant care for a minor injury (s. 28 (6))";
   if(o!=="0")why.push(`With para 3, 4 or 5, no attendant care is paid for a minor injury ${sec("s. 28 (6)")}`)}
  else if(inj==="nc"){
   if(o==="4"){tot=1e6;tots="no time limit with para 4";why.push(`Para 4 replaces the s. 18 (3) limit: $1,000,000 plus HST if not catastrophic ${sec("s. 28 (1) 4 i")}`)}
   else if(o==="3"){tot=130000;tots="instead of $65,000";why.push(`Para 3: up to $130,000 plus HST for a non-catastrophic impairment ${sec("s. 28 (1) 3")}`)}
   else{tot=65000;tots="medical, rehabilitation and attendant care together";why.push(`Not catastrophic: at most $65,000 plus HST for medical, rehabilitation and attendant care together ${sec("s. 18 (3)(a)")}`);
    if(o==="5")why.push(`Para 5 is a catastrophic impairment benefit, so it doesn't apply here ${sec("s. 28 (1) 5")}`)}
   lvl=tot;
   if(o==="4"){ac=6000;acs="para 4: the s. 28 (7) limit";why.push(`Attendant care with para 4: up to $6,000 a month plus HST ${sec("s. 19 (3) 3; s. 28 (7)(a)")}`)}
   else{ac=3000;acs="not catastrophic";why.push(`Attendant care: up to $3,000 a month plus HST ${sec(o==="3"?"s. 19 (3) 2":"s. 19 (3) 1 i")}`)}}
  else{
   if(o==="4"){tot=2e6;tots="para 4, no time limit";why.push(`Para 4 replaces the s. 18 (3) limit: $2,000,000 plus HST if catastrophic ${sec("s. 28 (1) 4 ii")}`)}
   else if(o==="5"){tot=2e6;tots="$1,000,000 + para 5's $1,000,000";why.push(`Catastrophic: $1,000,000 plus HST ${sec("s. 18 (3)(b)")}, and para 5 adds up to $1,000,000 plus HST: unlike paras 3 and 4, it does not say "instead of" the s. 18 (3) limit ${sec("s. 28 (1) 5; s. 18 (4)")}`)}
   else{tot=1e6;tots="medical, rehabilitation and attendant care together";why.push(`Catastrophic: at most $1,000,000 plus HST ${sec("s. 18 (3)(b)")}`);
    if(o==="3")why.push(`Para 3 is only for a non-catastrophic impairment, so it doesn't change this ${sec("s. 28 (1) 3")}`)}
   lvl=tot;ac=6000;acs="catastrophic";why.push(`Attendant care: up to $6,000 a month plus HST ${sec(o==="4"||o==="5"?"s. 19 (3) 3; s. 28 (7)(a)":"s. 19 (3) 1 ii")}`);
   if(o==="4"||o==="5")why.push(`Para 4 and 5 also cover case manager services ${sec("s. 28 (7)(b)")}`)}
  const noLimit=inj==="cat"||(inj==="nc"&&(o==="4"));
  if(noLimit){tl="None";tls=inj==="cat"?"catastrophic impairment (s. 20 (2)(a))":"optional para 4 (s. 20 (2)(b))";why.push(`No time limit ${sec(inj==="cat"?"s. 20 (2)(a)":"s. 20 (2)(b)")}`)}
  else if(kid.checked){tl="To age 28";tls="under 18 at the accident (s. 20 (1)(b))";why.push(`Under 18 at the accident: nothing for expenses after the 28th birthday ${sec("s. 20 (1)(b)")}`)}
  else{tl="260 weeks";tls="after the accident (s. 20 (1)(a))";why.push(`18 or older: nothing for expenses more than 260 weeks after the accident ${sec("s. 20 (1)(a)")}`)}
  if(inj==="minor"&&(o==="4"||o==="5"))why.push("The text doesn't say whether para 4 or 5 lifts the time limit for a minor injury; this shows the s. 20 (1) limit.");
  q('[data-o="tot"]').textContent=XPL.money(tot)+" + HST";q('[data-o="tots"]').textContent=tots;
  q('[data-o="ac"]').textContent=typeof ac==="number"?XPL.money(ac)+" + HST":ac;q('[data-o="acs"]').textContent=acs;
  q('[data-o="tl"]').textContent=tl;q('[data-o="tls"]').textContent=tls;
  d.querySelectorAll(`.${P}lad li`).forEach(li=>{const on=+li.dataset.l===lvl;li.classList.toggle("on",on);if(on)li.setAttribute("aria-current","true");else li.removeAttribute("aria-current")});
  q(`.${P}why`).innerHTML=why.map(w=>`<li>${w}</li>`).join("")}
 d.addEventListener("change",upd);upd();box.appendChild(d)}

/* ---------- tool 2: income replacement, week by week ---------- */
function irbTool(box){
 const d=el("div",P+"tool");d.id=P+"irb";const u=Math.random().toString(36).slice(2,7);
 d.innerHTML=`<h4>Try it: the weekly income replacement benefit</h4>
<p class="xhint">Your own numbers. The book gives no dollar maximum: it is the amount fixed by the optional benefit on the policy (s. 7 (1) "B"). Type it in, or leave it empty.</p>
<div class="${P}grid2">
 <label class="${P}fld" for="${P}g${u}">Gross weekly employment income ($)<input id="${P}g${u}" type="number" inputmode="decimal" min="0" step="10" value="1000"><small>Illustration: change it</small></label>
 <label class="${P}fld" for="${P}a${u}">Other income replacement assistance a week ($)<input id="${P}a${u}" type="number" inputmode="decimal" min="0" step="10" value="0"><small>Taken off the 70% figure (s. 7 (1) "A")</small></label>
 <label class="${P}fld" for="${P}b${u}">Weekly maximum bought on the policy ($)<input id="${P}b${u}" type="number" inputmode="decimal" min="0" step="10" placeholder="from the policy"><small>"The amount fixed by the optional benefit" (s. 7 (1) "B")</small></label></div>
<label class="xsl"><span>Week of disability: <b data-o="wk"></b></span><input type="range" data-i="wk" min="1" max="260" step="1" value="10"></label>
<div class="${P}wk" aria-hidden="true"><i class="u" style="width:${100/260}%"></i><i class="p" style="width:${103*100/260}%"></i><i class="c" style="flex:1"></i><em></em></div>
<div class="${P}wkl" aria-hidden="true"><span>1</span><span>104</span><span>260 weeks</span></div>
<div class="xchk"><label><input type="checkbox" data-i="ci"><span>Complete inability to do any job suited to their education, training or experience</span></label></div>
<div class="${P}res" aria-live="polite"><b class="n"></b><ul class="${P}why"></ul></div>
<p class="${P}note">Leaves out self-employment: 70% of a weekly self-employment loss is added (s. 7 (2) 2). After going back to work, the insurer may deduct 70% of the income earned (s. 7 (3)).</p>`;
 const q=s=>d.querySelector(s),G=q(`#${P}g${u}`),A=q(`#${P}a${u}`),B=q(`#${P}b${u}`),W=q('[data-i="wk"]'),CI=q('[data-i="ci"]'),res=q(`.${P}res`);
 const num=e=>{const v=parseFloat(e.value);return isFinite(v)&&v>=0?v:null},m=XPL.money,c2=v=>"$"+v.toLocaleString("en-CA",{minimumFractionDigits:2,maximumFractionDigits:2});
 function upd(){
  const wk=+W.value,g=num(G)||0,a=num(A)||0,b=num(B),why=[];
  q('[data-o="wk"]').textContent=wk+(wk>104?" (after 104)":"");W.setAttribute("aria-valuetext","week "+wk);
  q(`.${P}wk em`).style.left=((wk-.5)*100/260)+"%";
  CI.closest("label").style.display=wk>104?"":"none";
  let pay=null,txt;
  if(wk===1){txt="Nothing this week";why.push(`The first week of the disability is not paid ${sec("s. 6 (2)(a)")}`)}
  else if(wk>104&&!CI.checked){txt="Nothing this week";why.push(`After the first 104 weeks, IRB is paid only for a complete inability to do any job suited to the person's education, training or experience ${sec("s. 6 (2)(b)")}. Tick the box if there is one.`)}
  else{
   const seventy=g*.7;let base=seventy;
   why.push(`70% of ${m(g)} = ${c2(seventy)} ${sec("s. 7 (2) 1 i")}`);
   if(wk>104){base=Math.max(seventy,185);why.push(`After 104 weeks: the greater of that and $185 = ${c2(base)} ${sec("s. 7 (2) 1 ii")}`)}
   const A1=Math.max(0,base-a);if(a)why.push(`Less other income replacement assistance ${m(a)}: "A" = ${c2(A1)} ${sec("s. 7 (1)")}`);
   if(b==null){pay=A1;txt=c2(A1)+" or the policy's maximum, if lower";why.push(`You get the lesser of "A" and the weekly maximum on the policy ${sec("s. 7 (1)")}. Type the maximum to compare.`)}
   else{pay=Math.min(A1,b);txt=c2(pay)+" a week";why.push(A1<=b?`"A" (${c2(A1)}) is not more than the policy's ${m(b)}, so "A" is paid ${sec("s. 7 (1)")}`:`The policy's maximum ${m(b)} is lower than "A" (${c2(A1)}), so the maximum is paid ${sec("s. 7 (1)")}`)}}
  res.classList.toggle("no",pay==null);res.querySelector(".n").textContent=txt;
  res.querySelector("ul").innerHTML=why.map(w=>`<li>${w}</li>`).join("")}
 d.addEventListener("input",upd);d.addEventListener("change",upd);upd();box.appendChild(d)}

/* ---------- the page ---------- */
function render(host){
 if(!document.getElementById(P+"css")){const s=document.createElement("style");s.id=P+"css";s.textContent=CSS;document.head.appendChild(s)}
 const root=el("div",P+"root");host.appendChild(root);
 const SECS=[["big","July 2026"],["map","Map"],["mem","Remember"],["p2","Part II"],["p3","Part III"],["p4","Part IV"],["p5","Part V"],["p6","Part VI"],["p8","Part VIII"]];
 const nav=el("nav",P+"nav");nav.setAttribute("aria-label","Go to a part of this law");
 nav.innerHTML=SECS.map(([id,t])=>`<button type="button" class="${P}jb" data-go="${id}">${t}</button>`).join("");
 nav.onclick=e=>{const b=e.target.closest("[data-go]");if(!b)return;const t=root.querySelector("#"+P+b.dataset.go);if(t){t.scrollIntoView({block:"start",behavior:XPL.reducedMotion.matches?"auto":"smooth"});const h=t.querySelector("h3");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}};
 root.appendChild(nav);

 // 1. the big picture: s. 2
 let S=head("big","§2","The big change: July 1, 2026","s. 2 (1.0.1) to (1.0.4)","gen");
 S.insertAdjacentHTML("beforeend",`<p class="${P}lead">Every policy made or renewed from July 1, 2026: Parts II, IV, V and VI are offered as optional benefits ${sec("s. 2 (1.0.1)")}. Part III (medical, rehabilitation, attendant care) stays standard ${sec("OAP 1, 4.1.1")}.</p>
<div class="${P}big">
 <div class="${P}pt"><b>Part II</b><span>Income replacement, non-earner, caregiver</span><span class="${P}badge opt">optional</span></div>
 <div class="${P}pt std"><b>Part III</b><span>Medical, rehabilitation, attendant care</span><span class="${P}badge std">mandatory</span></div>
 <div class="${P}pt"><b>Part IV</b><span>Education, visitors, housekeeping, clothing</span><span class="${P}badge opt">optional</span></div>
 <div class="${P}pt"><b>Part V</b><span>Death and funeral</span><span class="${P}badge opt">optional</span></div>
 <div class="${P}pt"><b>Part VI</b><span>More optional benefits (s. 28)</span><span class="${P}badge opt">optional</span></div></div>
<div class="${P}who"><b>Optional benefits only for:</b><span>Named insured</span><span>Spouse</span><span>Dependants</span><span>Listed drivers</span>${sec("s. 2 (1.0.4)")}</div>
<p class="${P}lead">Renewal on or after July 1, 2026: the old optional amounts carry on, until the named insured and the insurer agree <b>in writing</b> to decline or change them ${sec("s. 2 (1.0.2)")}. Accidents in Canada or the US, or on a ship sailing between their ports ${sec("s. 2 (3)")}.</p>`);
 root.appendChild(S);anim(S,X_RENEW);quiz(S,Q.renew);quiz(S,Q.who);

 // 2. the map
 S=head("map","Map","The whole schedule on one page","Parts II to VIII. Tap a part to zoom in","gen");root.appendChild(S);
 const mb=el("div");S.appendChild(mb);XPL.TOOLS.oapmap(mb,{parts:MAP});
 const tt=mb.querySelector(".omtitle");if(tt)tt.textContent="SABS, O. Reg. 34/10, by Part";
 const sv=mb.querySelector(".omsvg");if(sv)sv.setAttribute("aria-label","Map of the SABS. Choose a part to zoom in.");
 const wb=mb.querySelector('[data-m="all"]');if(wb)wb.textContent="Whole schedule";
 S.insertAdjacentHTML("beforeend",`<p class="${P}note">Teal: mandatory (Part III). Orange: optional. Purple: rules for everyone.</p>`);

 // 3. remember
 S=head("mem","!","Remember","The key numbers, each with its section","gen");
 const mm=el("div",P+"mem");
 MEM.forEach(([g,list])=>{mm.insertAdjacentHTML("beforeend",`<div class="${P}memg"><b>${esc(g)}</b><div class="${P}chips">${list.map(([n,t,s])=>`<div class="${P}chip"><b>${esc(n)}</b><span>${esc(t)}</span><i>${esc(s)}</i></div>`).join("")}</div></div>`)});
 S.appendChild(mm);root.appendChild(S);

 // 4. Part II
 S=head("p2","II","Income replacement, non-earner and caregiver","Part II, ss. 4-13","opt");root.appendChild(S);
 S.appendChild(cards(CARDS.II));
 S.insertAdjacentHTML("beforeend",`<p class="${P}note">Qualify for more than one of these three? The insurer tells you to choose one, and you have 30 days ${sec("OAP 1, 4.2.2")}. The insurer pays them within 10 business days of a complete application, if bought ${sec("OAP 1, 4.2.1")}.</p>`);
 irbTool(S);quiz(S,Q.floor);quiz(S,Q.neb);

 // 5. Part III
 S=head("p3","III","Medical, rehabilitation and attendant care","Part III, ss. 14-20","std");root.appendChild(S);
 S.appendChild(cards(CARDS.III));limitTool(S);quiz(S,Q.para3);quiz(S,Q.ac);quiz(S,Q.child);

 // 6. Part IV
 S=head("p4","IV","Payment of other expenses","Part IV, ss. 20.1-24","opt");root.appendChild(S);
 S.insertAdjacentHTML("beforeend",`<p class="${P}lead">Every insurer must offer these four ${sec("s. 20.1 (1)")}. Only for the named insured, the spouse, dependants and listed drivers ${sec("s. 20.1 (2)")}; buy them any time before an accident ${sec("s. 20.1 (3)")}.</p>`);
 S.appendChild(cards(CARDS.IV));
 S.insertAdjacentHTML("beforeend",`<div class="${P}box"><p>Even if bought: no IRB, non-earner, education, visitors or housekeeping for someone who ${sec("OAP 1, 4.3")}</p><ul>${LIMITS43.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`);

 // 7. Part V
 S=head("p5","V","Death and funeral benefits","Part V, ss. 26-27","opt");root.appendChild(S);
 S.appendChild(cards(CARDS.V));
 S.insertAdjacentHTML("beforeend",`<p class="${P}note">The insurer pays the death and funeral benefits within 30 days of a complete application, if bought ${sec("OAP 1, 4.2.1")}.</p>`);
 quiz(S,Q.death);

 // 8. Part VI
 S=head("p6","VI","Additional optional benefits","Part VI, ss. 28-30","opt");root.appendChild(S);
 S.insertAdjacentHTML("beforeend",`<p class="${P}lead">Every insurer must offer these ${sec("s. 28 (1)")}. OAP 1 lists paras 3 to 5 as "supplementary medical, rehabilitation and attendant care benefits" ${sec("OAP 1, 4.1.2")}.</p>
<div class="${P}paras">${PARA.map(([p,b,t,s])=>`<div class="${P}para"><small>${esc(p)}</small><b>${esc(b)}</b><span>${esc(t)}</span>${sec(s)}</div>`).join("")}</div>
<ul class="${P}more">${PARA_RULES.map(([t,s])=>`<li>${esc(t)} ${sec(s)}</li>`).join("")}</ul>
<p class="${P}note">Try them in the limit picker under Part III.</p>`);

 // 9. Part VIII
 S=head("p8","VIII","Claims: deadlines and time limits","ss. 32-34 and s. 56","gen");root.appendChild(S);
 anim(S,X_DEAD);anim(S,X_WEEKS);quiz(S,Q.late);quiz(S,Q.dispute);
 root.insertAdjacentHTML("beforeend",`<p class="${P}note">Sections marked "OAP 1" are from the Ontario Automobile Policy, section 4, in RIBO's Consolidated Examinee Resource (Dec 1, 2026). Dollar figures are shown only where the regulation states them; amounts "fixed by the optional benefit" are set by the policy, not by the regulation.</p>`);
}

LAWS.add({id:ID,n:"2",data:{MAP} /* the map lines: the side panel shows them for a cited section */,title:"Statutory Accident Benefits Schedule (SABS)",sub:"O. Reg. 34/10",
 about:"Accident benefits from July 1, 2026: Part III (medical, rehab, attendant care) mandatory, the rest optional. Limits, weeks and claim deadlines.",
 source:SRC,
 search:[
  {t:"SABS: the July 1, 2026 change",a:"Parts II, IV, V, VI optional; renewals keep old amounts until changed in writing (s. 2).",at:"#"+P+"big"},
  {t:"SABS: who gets optional benefits",a:"Named insured, spouse, dependants, listed drivers (s. 2 (1.0.4)).",at:"#"+P+"big"},
  {t:"SABS map",a:"The whole schedule by Part, zoomable.",at:"#"+P+"map"},
  {t:"SABS numbers to remember",a:"7 days, 30 days, 104 weeks, 260 weeks, $3,500, $65,000, $1,000,000.",at:"#"+P+"mem"},
  {t:"Income replacement benefit calculator",a:"70% of gross weekly income, first week unpaid, $185 after 104 weeks (ss. 6, 7).",at:"#"+P+"irb"},
  {t:"Non-earner and caregiver benefits",a:"4-week wait, age 18, 104 weeks (ss. 12, 13).",at:"#"+P+"c-neb"},
  {t:"Medical, rehabilitation and attendant care limits",a:"$3,500 minor injury, $65,000, $1,000,000 catastrophic, optional $130,000 / $2,000,000 (ss. 18-20, 28).",at:"#"+P+"limits"},
  {t:"Attendant care monthly limit",a:"$3,000 or $6,000 a month plus HST (s. 19 (3), s. 28 (7)).",at:"#"+P+"c-acb"},
  {t:"Lost education, visitors, housekeeping, clothing",a:"Optional Part IV benefits (ss. 20.1-24).",at:"#"+P+"p4"},
  {t:"Death and funeral benefits",a:"180 days, or 156 weeks if continuously disabled (ss. 26, 27).",at:"#"+P+"p5"},
  {t:"SABS optional benefits, s. 28",a:"Paras 3, 4, 5, dependant care, indexation.",at:"#"+P+"p6"},
  {t:"Accident benefits claim deadlines",a:"7 days notice, 30 days application, 10 business days, 2 years to dispute (ss. 32, 34, 56).",at:"#"+P+"p8"}],
 render});
})();
