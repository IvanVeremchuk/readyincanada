/* Hard words (task 380): exam words a newcomer may not know that the course glossary doesn't explain (divulge, jeopardize, unconscionable).
   Each has a plain meaning of 3 to 8 words, in the sense the site's own law text and explanations use it. gloss.js underlines them like
   glossary words, and the Term tab shows the meaning, also for a selected word. A word the glossary already explains is never here:
   "see" sends its forms to that glossary entry instead (indemnify is Indemnity), so it is one card, not two.
   [word, plain meaning, other forms] or [word, {see: glossary name}, other forms] */
(function(){
"use strict";
const LIST=[
 ["divulge","reveal; tell something private",["divulges","divulged","divulging"]],
 ["jeopardize","put at risk of harm or loss",["jeopardizes","jeopardized"]],
 ["unconscionable","so one-sided it is very unfair",[]],
 ["remuneration","pay for work, such as commission",[]],
 ["solicit","ask people to buy insurance",["solicits","soliciting","solicited"]],
 ["procure","arrange or obtain for someone",["procures","procuring","procured"]],
 ["integrity","honesty and strong moral principles",[]],
 ["prospective","possible, in the future",[]],
 ["in strict confidence","kept private; told to no one",[]],
 ["clerical","office paperwork, not advice or sales",[]],
 ["intermediary","a go-between, such as a broker",["intermediaries"]],
 ["contravene","break or go against a rule",["contravenes","contravened","contravening","contravention"]],
 ["allegation","a claim that is not yet proven",["allegations"]],
 ["incompetence","a serious lack of knowledge, skill or judgment",[]],
 ["incapacitated","a physical or mental condition limits their work",[]],
 ["reprimand","a formal warning, which may be recorded",["reprimands","reprimanded"]],
 ["revoke","cancel, such as a registration",["revokes","revoked","revoking"]],
 ["revocation","cancelling a registration or licence",[]],
 ["affidavit","a written statement sworn to be true",[]],
 ["stipulate","state as a firm condition",["stipulates","stipulated"]],
 ["lapse","let a policy end by not paying",["lapses","lapsed"]],
 ["forfeit","lose a right or policy as a penalty",[]],
 ["practicable","can really be done; realistic",[]],
 ["prescribed","set out in the law or its regulations",[]],
 ["statutory","set by a law (a statute)",[]],
 ["reinstate","put back in force",["reinstates","reinstated"]],
 ["waive","give up a right or charge",["waives","waived","waiver"]],
 ["disentitle","take away the right to a benefit",["disentitles","disentitled"]],
 ["indictable offence","a serious criminal offence",["indictable offences"]],
 ["impoundment","police seize and hold the vehicle",[]],
 ["mitigate","reduce the harm; prevent more loss",["mitigates","mitigated","mitigating"]],
 ["contingent","depends on something else happening",[]],
 ["perishable","goods that spoil quickly, like food",[]],
 ["deterioration","slowly getting worse over time",[]],
 ["counterfeit","fake, made to look real",[]],
 ["forgery","a faked signature or document",["forgeries"]],
 ["defamation","false words that harm someone's reputation",[]],
 ["libel","false, harmful words in writing",[]],
 ["slander","false, harmful words spoken aloud",[]],
 ["tort","a civil wrong, like negligence",["torts"]],
 ["vicarious liability","liable for another's acts, like an employee's",[]],
 ["precedent","an earlier court decision that is followed",["precedents"]],
 ["jurisdiction","the area where a law or court applies",["jurisdictions"]],
 ["unilateral","only one side makes an enforceable promise",[]],
 ["aleatory","a contract whose payout depends on chance",[]],
 ["contract of adhesion","one side writes it; no negotiating",[]],
 ["contra proferentem","unclear terms favour whoever didn't write them",[]],
 ["ambiguity","wording that can be read two ways",["ambiguities","ambiguous"]],
 ["voidable","can be cancelled by one side",[]],
 ["warranty","a seller's or builder's promise of quality",["warranties"]],
 ["insolvency","unable to pay debts when due",["insolvent"]],
 ["solvency","able to pay its claims and debts",[]],
 ["mismanagement","running something badly or carelessly",[]],
 ["bailee","someone holding another's goods, like a dry cleaner",["bailees"]],
 ["lienholder","a lender with a claim on the car",["lienholders"]],
 ["repatriation","bringing a sick traveller back home",[]],
 ["underwriting","deciding which risks to accept, at what price",[]],
 ["underwriter","the insurer's person who accepts and prices risks",["underwriters"]],
 ["omission","something left out or not done",["omissions"]],
 ["indemnify",{see:"Indemnity"},["indemnifies","indemnified"]],
 ["induce",{see:"Inducement"},["induces","induced"]],
 ["coercion",{see:"Coerce"},[]],
 ["misrepresent",{see:"Misrepresentation"},["misrepresents","misrepresented","misrepresenting"]],
 ["negligent",{see:"Negligence"},["negligently"]]];
const norm=t=>String(t||"").toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();
let BY=null;
// word or form -> {name, meaning, src:"hard"}, or the glossary's own entry for a "see" word
function build(){BY=new Map();LIST.forEach(([w,m,forms])=>{let e;
    if(typeof m==="string")e={name:w,meaning:m.charAt(0).toUpperCase()+m.slice(1)+".",src:"hard",d:"",alt:forms};
    else{const g=window.GLOSSARY&&GLOSSARY.all().find(x=>x.name===m.see);if(!g)return;e=g}
    [w].concat(forms).forEach(f=>{const k=norm(f);if(!BY.has(k))BY.set(k,e)})});return BY}
window.HARDWORDS={find:t=>(BY||build()).get(norm(t))||null,forms:()=>[...(BY||build()).entries()],list:()=>LIST.slice(),norm};
})();
