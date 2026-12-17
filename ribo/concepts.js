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

const C=[
/* 3. Occurrence vs claims-made: topics.js "Occurrence vs claims-made". */
{id:"occ",title:"OCCURRENCE: when it happens · CLAIMS-MADE: when it's claimed",
 test:q=>/claims[- ]made|occurrence[- ](form|basis|based|policy|wording|trigger)/i.test(txt(q)),
 steps:()=>[
  {cap:"Occurrence: covers injury that HAPPENS during the policy, whenever the claim comes",html:row([["Before","none"],["Policy period: the injury happens ✓","a"],["Claim comes later: still covered","pot"]])},
  {cap:"Claims-made: covers claims MADE during the policy, for work after the retroactive date",html:row([["Retroactive date → work","pot"],["Policy period: the claim is made ✓","b"],["Claim made after: not this policy","none"]])}]},

/* 1. E&O: topics.js "E&O" entries: professional liability for a broker's own mistakes, such as forgetting an endorsement the
   client asked for; and for mistakes in advice or services (brokers, accountants, consultants). Q#236: clients can hold brokers
   liable for errors. Not on the questions about the E&O a brokerage must carry (By-Law No. 3, Reg. 991). */
{id:"eo",title:"E&O = insurance for the broker's own mistakes",
 test:q=>/\bbroker(age)?\s+(forgets|forgot|makes a mistake|made a mistake|placed the wrong|failed to)/i.test(q.q)&&!/By-Law|Reg\. 991|deductible|equity|minimum/i.test(q.q),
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
 test:q=>/actual cash value|\bACV\b|replacement cost|depreciat/i.test(txt(q))&&!/DC-PD|at fault|collision|overtak/i.test(q.q),
 steps:()=>[
  {cap:"Replacement cost: the price to replace with new items of like kind and quality",html:row([["Replacement cost (new)","a"]])},
  {cap:"Depreciation: the part of that value already used up",html:`<div class="sprow"><div class="spx wa" style="flex:.7 1 0">Still there</div><div class="spx wb" style="flex:.3 1 0">Depreciation</div></div>`},
  {cap:"Actual cash value = replacement cost minus depreciation",html:`<div class="sprow"><div class="spx wa" style="flex:.7 1 0">ACV</div><div class="spx wn" style="flex:.3 1 0">− depreciation</div></div>`}]},

/* 5. Broker vs agent vs direct writer: topics.js. */
{id:"agent",title:"BROKER works for the client · AGENT works for the insurer",
 test:q=>/captive|direct writer|exclusive agent|between a broker and an? (agent|captive)/i.test(q.q),
 steps:()=>[
  {cap:"A broker works for the client and places business with many insurers (licensed by RIBO)",html:row([["Client","b"],["Broker","b"]],true)+gap+row([["Insurer 1","a"],["Insurer 2","a"],["Insurer 3","a"]])},
  {cap:"An agent works for the insurer; a captive agent sells only one company (licensed by FSRA)",html:row([["One insurer","a"],["Agent","a"],["Client","pot"]],true)},
  {cap:"A direct writer is an insurer selling straight to the public through its own staff, phone or website",html:row([["Insurer","a"],["Public","pot"]],true)}]},

/* 6. Negligence: Q#92's explanation lists the four: a duty of care, a breach, causation and actual damage. For "not negligent"
   stems: liability coverage pays only when the insured is legally liable (exam1#47, exam3#44, exam3#66 explanations). */
{id:"neg",title:"NEGLIGENCE = duty + breach + causation + damage",
 test:q=>/duty of care|\bcausation\b/i.test(txt(q))&&/negligen/i.test(txt(q))||/\b(was not|wasn't|no one was) negligent\b|without negligence/i.test(q.q),
 steps:q=>{const four=w=>row([["Duty of care",w],["Breach of it",w],["Causation",w],["Actual damage",w]]);
  const st=[{cap:"Negligence needs all four: a duty of care, a breach of that duty, causation and actual damage",html:four("a")}];
  if(/\b(was not|wasn't|no one was) negligent\b|without negligence/i.test(q.q)){
   st.push({cap:"Here the question says: not negligent. So there is no legal liability",html:four("none")});
   st.push({cap:"Liability coverage pays only when the insured is legally liable, so look for cover that pays without it",html:row([["Liability: needs legal liability","none"],["The answer: "+q.o[q.a],"a"]])})}
  return st}},

/* 7. Peril vs hazard: topics.js "Peril vs hazard"; morale hazard (carelessness or indifference because insurance exists) from
   exam3#49's explanation, shown only when the question names morale. Not where the explanation groups carelessness with moral. */
{id:"hazard",title:"PERIL causes the loss · HAZARD makes it likelier",
 test:q=>(/\b(physical|moral|morale) hazard\b/i.test(q.o[q.a])||/^which is an? (MORAL|PHYSICAL|MORALE) hazard\b/i.test(q.q)||/\bperil rather than a hazard\b|\bhazard rather than a peril\b/i.test(q.q))&&!/grouped with moral/i.test(q.e||""),
 steps:q=>{const k=(/\b(physical|moral|morale) hazard\b/i.test(q.o[q.a])?q.o[q.a]:q.q).toLowerCase(),mor=/morale/i.test(q.q+" "+q.o.join(" ")),hit=x=>k.includes(x);
  const boxes=w=>row([["Physical hazard: a thing (oily rags, bad wiring)",w("physical hazard")],["Moral hazard: a person's dishonesty",w("moral hazard")]].concat(mor?[["Morale hazard: carelessness because insurance exists",w("morale hazard")]]:[]));
  return [
   {cap:"A peril causes the loss: fire, theft, wind, lightning",html:row([["Peril = the cause",/hazard/.test(k)?"b":"a"]])},
   {cap:"A hazard makes a loss more likely or worse",html:boxes(()=>"pot")},
   {cap:`The answer: ${q.o[q.a]}`,html:boxes(x=>hit(x)&&!(x==="moral hazard"&&hit("morale"))?"a":"pot")}]}},

/* Batch B. 4. Named perils vs all risks: topics.js "Basic form: named perils" (covers only the perils listed, such as fire, wind and
   theft; narrowest) and "Comprehensive form: all risks" (everything is covered unless the policy excludes it; widest). */
{id:"perils",title:"NAMED PERILS = only the list · ALL RISKS = all but the exclusions",
 test:q=>/named perils?|all[- ]risks?|basic form|comprehensive form|broad form/i.test(txt(q)),
 steps:q=>[
  {cap:"Named perils (basic form): only the perils listed in the policy, such as fire, wind and theft. Narrowest",html:row([["Fire ✓","a"],["Wind ✓","a"],["Theft ✓","a"],["Not on the list ✗","none"]])},
  {cap:"All risks (comprehensive form): everything is covered unless the policy excludes it. Widest",html:row([["Everything ✓","b"],["Exclusions ✗","none"]])}].concat(/broad/i.test(txt(q))?[
  {cap:"Broad form, the middle option: all risks on the building, named perils on the contents",html:row([["Building: all risks","b"],["Contents: named perils","a"]])}]:[])},

/* 12. Utmost good faith and 8. material fact: topics.js "Utmost good faith": both sides must be honest; the client must disclose
   every material fact (anything that would change the insurer's decision or price); hiding one can void the policy. */
{id:"faith",title:"UTMOST GOOD FAITH = both sides must be honest",
 test:q=>/utmost good faith|uberrimae/i.test(txt(q)),
 steps:()=>[
  {cap:"Both sides must be honest: the client and the insurer",html:row([["Client: honest","b"],["Insurer: honest","a"]],true)},
  {cap:"The client must disclose every material fact: anything that would change the insurer's decision or price",html:row([["Client","b"],["Every material fact","pot"],["Insurer","a"]],true)},
  {cap:"Hiding one can void the policy",html:row([["Fact hidden","none"],["Policy can be void","b"]],true)}]},
{id:"material",title:"MATERIAL FACT = it would change the insurer's decision or price",
 test:q=>/material fact|misrepresent|non-?disclos|conceal/i.test(txt(q))&&!/material change|RIBO|misconduct/i.test(q.q),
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
 test:q=>/subrogat/i.test(txt(q)),
 steps:()=>[
  {cap:"Someone else causes the client's loss",html:row([["Person who caused it","none"],["Client's loss","b"]],true)},
  {cap:"The insurer pays the client's claim",html:row([["Insurer","a"],["Client paid","b"]],true)},
  {cap:"Then the insurer steps into the client's shoes and can sue whoever caused the loss, to get its money back",html:row([["Insurer (in the client's shoes)","a"],["Person who caused it","none"]],true)},
  {cap:"The client must not give that right away",html:row([["The client must not give the right away","b"]])}]}
];
function concept(q){if(!q||!q.q||!q.o)return null;for(const c of C){let ok=false;try{ok=c.test(q)}catch(e){}if(!ok)continue;
  const st=c.steps(q);if(!st||!st.length)continue;
  const el=S.render({title:c.title,steps:st,answer:`Answer: ${q.o[q.a]}`,why:null});el.classList.add("spcon");return [c.id,el]}return null}
S.concept=concept;S.CONCEPTS=C;
const css=document.createElement("style");css.textContent=`.sp.spcon .spt{font-weight:800;font-size:15px;letter-spacing:.01em} .sp .sparr2{align-self:center;font:700 18px var(--body,system-ui,sans-serif);padding:0 2px;color:var(--ink)}`;
document.head.appendChild(css);
})();
