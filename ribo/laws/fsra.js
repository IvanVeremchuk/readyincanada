/* Law 5: FSRA's Q&A for insurers on the July 1, 2026 accident benefits changes (guidance, not a law).
   Every line cites the Q&A topic heading it comes from ("FSRA Q&A, <heading>"), plus the section the answer itself names.
   Cross-checks: SABS (O. Reg. 34/10) s. 2 and the exam book's OAP 1 s. 4.1.2. */
(function(){
const Q="FSRA Q&A, ",
 FL=Q+"Fleet Policies and Optional Accident Benefits",R47=Q+"OPCF 47R",IC=Q+"Individual coverages, bundles and limits",
 CO=Q+"Costing analysis",UW=Q+"Underwriting rules",FP=Q+"Filing processes";
const SRC={t:"FSRA auto reform accident benefits optionality Q&A for Insurers (updated Oct 14, 2026)",
 u:"https://www.fsrao.ca/industry/auto-insurance/changes-statutory-accident-benefits-coverage-ontario-july-1-2026/fsra-auto-reform-accident-benefits-optionality-qa-insurers"};
const esc=x=>String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;"),C=x=>'<span class="xsec">'+esc(x)+"</span>";
const src=topic=>({t:SRC.t+", "+topic,u:SRC.u});

/* ---------- Remember strip: [big, small, cite] ---------- */
const REMEMBER=[
 ["July 1, 2026","applies to all customers, not only new business",R47],
 ["3 stay mandatory","medical, rehabilitation, attendant care",R47],
 ["9 optional","coverages an insurer may offer one by one or in bundles",IC],
 ["4 groups","named insured, spouse, dependants, listed drivers",R47+"; SABS s. 2(1.0.4)"],
 ["Same at renewal","same coverages and limits as the expiring policy",IC],
 ["No time limit","on renewing pre-July 2026 coverages and limits",IC],
 ["In writing","the only way a renewing customer's cover changes",IC+"; SABS s. 2(1.0.2)"],
 ["No buy-back","opted out = only post-July 2026 options",IC],
 ["47R later","added at a midterm AB change or at renewal",R47],
 ["3 choices","caregiver and housekeeping at renewal: keep, new standard, opt out",IC],
 ["All impairment","the default on a new business quote",IC]];

/* ---------- the zoomable map: one part per topic heading of the Q&A, in the page's own order ---------- */
const MAP=[
 {id:"fleet",t:"Fleet policies",s:"FSRA Q&A",tone:"other",r:[20,100,470,330],one:"Fleets and rideshare: explain, and tell FSRA",
  keys:["Talk to fleet owners","Rideshare: tell FSRA","Named, deemed, listed"],
  lines:[["When a fleet asks to change optional accident benefits, discuss the changes and what they mean for its drivers and employees.",FL],
   ["Fleet owners should understand the optional coverages, who may be eligible, and that eligibility can depend on the facts of a claim.",FL],
   ["Encourage fleet owners to pass the coverage information on to drivers and employees.",FL],
   ["Rideshare fleets use non-standard forms: insurers should tell FSRA if optional accident benefits are removed or reduced.",FL],
   ["Named insured: identified as an insured under the policy. Listed driver: identified in the policy as a driver of the insured automobile.",FL],
   ["Deemed named insured: may be treated as a named insured when the rules in SABS s. 3(7)(f) or (g) are met. It depends on the facts.",FL+"; SABS s. 3(7)(f), (g)"],
   ["One person can be both a listed driver and a deemed named insured.",FL]]},
 {id:"o47",t:"OPCF 47R",s:"FSRA Q&A",tone:"a",r:[510,100,470,660],one:"Big picture: all customers",
  keys:["3 stay mandatory","4 groups"],
  lines:[["The July 1, 2026 changes apply to all customers, not only to new business.",R47],
   ["From that date, every accident benefit except medical, rehabilitation and attendant care becomes optional.",R47],
   ["Optional benefits apply only to: the named insured, their spouse, the dependants of either, and persons listed as drivers of the insured automobile.",R47+"; SABS s. 2(1.0.4)"],
   ["Insurers are encouraged to make sure all drivers are listed on the vehicle or policy.",R47],
   ["Policies effective before July 1, 2026 don't get OPCF 47R right away: it is added for a midterm change to optional benefits before renewal, or at renewal.",R47],
   ["Before July 1: clear, transparent and fair messages so customers can review their benefits before renewal. They add to the renewal package's reform information; they don't replace it.",R47],
   ["After July 1: keep communicating clearly, transparently and fairly, so customers choose for their own needs.",R47]]},
 {id:"two",t:"Two limits, one claim",s:"FSRA Q&A",tone:"a",in:"o47",r:[534,300,205,205],one:"$400 or $1,000?",keys:["The policy claimed"],
  lines:[["Example in the Q&A: income replacement of $400 under the person's own policy and $1,000 under their spouse's policy. Which applies?",R47],
   ["Insurers must treat the customer fairly and follow their rights under the OPCF 47R: they get the coverage of the policy they are eligible under and chose to claim under.",R47]]},
 {id:"cars",t:"Several cars",s:"FSRA Q&A",tone:"a",in:"o47",r:[751,300,205,205],one:"One policy-level endorsement",keys:["Vehicle IDs OK"],
  lines:[["OPCF 47R is a policy-level endorsement, but it may include vehicle details such as vehicle IDs.",R47],
   ["Allowed if customers are treated fairly, the approach is transparent, and customers can reach the highest coverage available under the policy they claim under.",R47]]},
 {id:"comm",t:"Telling customers",s:"FSRA Q&A",tone:"a",in:"o47",r:[534,517,205,205],one:"Clear, transparent and fair",keys:["Before renewal"],
  lines:[["Insurers and their intermediaries must communicate in a clear, transparent and fair way to build awareness of the changes.",R47],
   ["Existing customers may want to review or adjust their benefits before their renewal date.",R47]]},
 {id:"late",t:"Adding the 47R",s:"FSRA Q&A",tone:"a",in:"o47",r:[751,517,205,205],one:"Midterm change or renewal",keys:["Not right away"],
  lines:[["FSRA doesn't require OPCF 47R to be added right away to policies effective before July 1, 2026.",R47],
   ["It is added for a midterm change to optional benefits before renewal, or when the policy renews.",R47]]},
 {id:"cov",t:"Individual coverages, bundles and limits",s:"FSRA Q&A",tone:"b",r:[20,450,470,880],one:"Offer, quote, renew",keys:[],
  lines:[["The biggest topic of the Q&A: bundles, limits, quotes, renewals, and the caregiver and housekeeping benefits.",IC]]},
 {id:"bun",t:"Bundles",s:"FSRA Q&A",tone:"b",in:"cov",r:[44,640,205,205],one:"Real choice, not one big bundle",keys:["Decline higher cost"],
  lines:[["Offering each of the nine optional coverages on its own is a preferred, 'supported practice'. A filing isn't rejected without it.",IC],
   ["Bundles only: allowed if they fit consumer needs and give enough choice.",IC],
   ["Customers must always be able to decline higher cost coverages, whatever the bundles.",IC],
   ["One bundle of all nine doesn't meet the goal of more choice.",IC],
   ["No more direction is coming on bundles; they will vary by insurer and should be based on evidence of consumer needs.",IC],
   ["New and current optional coverages may be bundled on evidence of need. Bundle rates and rules are filed for FSRA's review and approval.",IC]]},
 {id:"lim",t:"Limits",s:"FSRA Q&A",tone:"b",in:"cov",r:[261,640,205,205],one:"New limits OK, current ones still offered",keys:["Lower or higher"],
  lines:[["Insurers may file for new or additional limits, lower or higher.",IC],
   ["Accelerated filing path: all existing limits must be offered to new business. Non-accelerated: a rationale and evidence are needed to change them.",IC],
   ["Lower limits (the Q&A's example: income replacement of $300/week) need evidence of consumer need, and current limits must still be offered.",IC],
   ["Visitors' expenses and personal items: 'reasonable and necessary' expenses up to the defined maximum. Insurers may call this 'unlimited', 'no limit' or 'all reasonable expenses'.",IC],
   ["A specific dollar limit there needs actuarial or other evidence and the non-accelerated path.",IC],
   ["Policy level or risk level: insurers file to match their own rate and risk classification.",IC]]},
 {id:"quo",t:"Quoting new business",s:"FSRA Q&A",tone:"b",in:"cov",r:[44,857,205,205],one:"Show every option, price each one",keys:["Plain language"],
  lines:[["New business may be quoted with the mandatory coverages and recommended optional coverages or bundles.",IC],
   ["It should be clear which coverages are optional on the quote or offer.",IC],
   ["The premium for each optional coverage or bundle should be clear on the quote.",IC],
   ["Each optional coverage should be briefly explained in plain language.",IC],
   ["Online: easy to add or remove optional coverages without having to speak to an agent or broker.",IC],
   ["Unsure customers should get support to make a reasonable choice for their profile.",IC],
   ["Recommended or not, customers should know all the optional coverages and limits the insurer offers.",IC]]},
 {id:"ren",t:"Renewing old policies",s:"FSRA Q&A",tone:"b",in:"cov",r:[261,857,205,205],one:"Same cover until agreed in writing",keys:["No time limit"],
  lines:[["Existing policies renew with the same coverages and limits as the expiring policy, unless the customer agrees to a change in writing.",IC+"; SABS s. 2(1.0.2)"],
   ["There is no time limit on renewing with pre-July 2026 coverages and limits.",IC],
   ["A renewing customer who opts out gets the post-July 2026 coverages, limits and bundles. No buy-back to the old ones.",IC]]},
 {id:"care",t:"Caregiver + housekeeping",s:"FSRA Q&A",tone:"b",in:"cov",r:[44,1074,205,205],one:"Now optional; all impairments is standard",keys:["3 choices"],
  lines:[["Before July 1, 2026: mandatory; catastrophic impairment with prescribed limits was standard; non-catastrophic impairment was an optional buy-up.",IC],
   ["On or after July 1, 2026: optional; all impairments is the legislated standard, with no prescribed limits.",IC],
   ["New business: insurers may also offer a 'catastrophic impairment only' buy-down, if filed and approved.",IC+"; SABS s. 28 (1.1)"],
   ["New business quotes must offer all impairment. It costs more than catastrophic only. A quote defaulted to one option must default to all impairment.",IC],
   ["At renewal: keep the same level, choose the new all impairment standard, or opt out of the coverage entirely.",IC],
   ["The definitions of 'impairment' and 'catastrophic impairment' don't change.",IC]]},
 {id:"mid",t:"Before renewal",s:"FSRA Q&A",tone:"b",in:"cov",r:[261,1074,205,205],one:"Adding or swapping a car? Offer choices",keys:["Have a process"],
  lines:[["Optional benefits should be available to all customers from July 1, 2026.",IC],
   ["A customer who asks for options before renewal, including when adding or substituting a vehicle, must be able to get them: insurers need a process for this.",IC]]},
 {id:"uw",t:"Underwriting rules",s:"FSRA Q&A",tone:"a",r:[510,780,470,280],one:"Optional to buy, never optional to offer",
  keys:["No decline rules","Insurance Act s. 238"],
  lines:[["No underwriting decline rules for any optional accident benefit: they are optional only for the insured to buy, and insurers must offer them under the SABS.",UW],
   ["Eligibility rules for new higher limits are allowed if they let a consumer decline a limit under s. 238 of the Insurance Act and fit the Act and FSRA's fair consumer principles.",UW+"; Insurance Act s. 238"]]},
 {id:"cost",t:"Costing analysis",s:"FSRA Q&A",tone:"other",r:[510,1080,470,140],one:"The total premium is what counts",keys:[],
  lines:[["The costing analysis was released to the industry in May.",CO],
   ["Insurers don't have to use the Oliver Wyman costing analysis; they explain any assumptions that differ.",CO],
   ["FSRA sets no minimum-premium benchmark for small coverages; a rise on one is offset by cuts on others.",CO],
   ["FSRA checks whether the total premium across all optional coverages is reasonable and fits the benchmark.",CO],
   ["Losses spread differently from the benchmark? Consider the non-accelerated path, with actuarial justification.",CO]]},
 {id:"fil",t:"Filing processes",s:"FSRA Q&A",tone:"other",r:[510,1240,470,140],one:"Two paths: accelerated or regular",keys:[],
  lines:[["Accelerated path: a decision in 30 business days, file anytime; it needs the standard cost benchmarks.",FP],
   ["Regular path: file in the August to September filing window.",FP],
   ["No freeze or blackout period. Keep unrelated changes out of the reform filing.",FP],
   ["A communication plan (customer messages and broker and agent training) is filed; the materials themselves are not.",FP],
   ["New ARCTICS filing type: 'Special Filing'. Insurers may amend the standard OPCF 47R into a non-standard one (non-accelerated path).",FP],
   ["CLEAR 2026 table: two options for reporting.",FP]]}];

/* ---------- step-by-step pictures ---------- */
const BIG={id:"fsra-big",title:"July 1, 2026: what becomes optional, and for whom",
 about:"Three benefits stay mandatory, nine become optional, and optional benefits cover four groups of people.",
 height:250,
 parts:{head:{kind:"text",size:"l"},mid:{kind:"text",size:"m"},sub:{kind:"text",size:"s"},sub2:{kind:"text",size:"s"},
  m1:{kind:"box",w:108,h:36,tone:"b"},m2:{kind:"box",w:108,h:36,tone:"b"},m3:{kind:"box",w:108,h:36,tone:"b"},
  o1:{kind:"box",w:164,h:28,tone:"other"},o2:{kind:"box",w:164,h:28,tone:"other"},o3:{kind:"box",w:164,h:28,tone:"other"},
  o4:{kind:"box",w:164,h:28,tone:"other"},o5:{kind:"box",w:164,h:28,tone:"other"},o6:{kind:"box",w:164,h:28,tone:"other"},
  o7:{kind:"box",w:164,h:28,tone:"other"},o8:{kind:"box",w:164,h:28,tone:"other"},o9:{kind:"box",w:164,h:28,tone:"other"},
  ins:{kind:"box",w:220,h:44,tone:"a"},
  pN:{kind:"person",tone:"a"},pS:{kind:"person",tone:"plain"},pD:{kind:"person",tone:"plain"},pL:{kind:"person",tone:"b"},pX:{kind:"person",tone:"other"},
  nN1:{kind:"text",size:"s"},nN2:{kind:"text",size:"s"},nS:{kind:"text",size:"s"},nD:{kind:"text",size:"s"},
  nL1:{kind:"text",size:"s"},nL2:{kind:"text",size:"s"},nX1:{kind:"text",size:"s"},nX2:{kind:"text",size:"s"}},
 steps:[
  {say:"On July 1, 2026, Ontario's accident benefits change. The change applies to all customers: new business and existing policies.",
   on:{head:[180,40,"July 1, 2026"],mid:[180,96,"All customers"],sub:[180,124,"new business and existing policies"],
    pN:[60,196,null,"a"],pS:[140,196],pD:[220,196],pL:[300,196,null,"b"]}},
  {say:"Three benefits stay mandatory: medical, rehabilitation and attendant care.",
   on:{head:[180,40,"3 stay mandatory"],m1:[62,110,"Medical"],m2:[180,110,"Rehab"],m3:[298,110,"Attendant"],
    sub:[180,160,"medical, rehabilitation, attendant care"]}},
  {say:"All the others become optional: income replacement, caregiver, non-earner, lost educational expenses, visitors' expenses, housekeeping and home maintenance, damage to personal items, death, and funeral. Nine in all.",
   on:{head:[180,30,"9 become optional"],o1:[92,72,"Income"],o2:[268,72,"Caregiver"],o3:[92,106,"Non-earner"],o4:[268,106,"Education"],
    o5:[92,140,"Visitors"],o6:[268,140,"Housekeeping"],o7:[92,174,"Personal items"],o8:[268,174,"Death"],o9:[180,208,"Funeral"]}},
  {say:"Optional means the customer chooses. The insurer still has to offer every one of them, and can't use underwriting rules to decline them.",
   on:{head:[180,36,"Optional to buy"],sub:[180,64,"the customer decides"],ins:[180,120,"Insurer must offer"],
    mid:[180,180,"No decline rules"],sub2:[180,206,"FSRA Q&A, Underwriting rules"]}},
  {say:"Optional benefits apply to four groups only: the named insured, their spouse, the dependants of either of them, and the persons listed as drivers of the insured car.",
   on:{head:[180,30,"They cover 4 groups"],pN:[52,108,null,"a"],pS:[140,108],pD:[228,108],pL:[316,108,null,"b"],
    nN1:[52,158,"Named"],nN2:[52,176,"insured"],nS:[140,158,"Spouse"],nD:[228,158,"Dependants"],nL1:[316,158,"Listed"],nL2:[316,176,"drivers"],
    sub:[180,222,"SABS s. 2(1.0.4)"]}},
  {say:"That is why FSRA encourages insurers to make sure every driver is listed on the vehicle or the policy. The fourth group is the drivers the policy lists.",
   on:{head:[180,30,"List every driver"],pN:[52,108,null,"plain"],pS:[140,108],pD:[228,108],pL:[316,108,null,"b"],
    nN1:[52,158,"Named"],nN2:[52,176,"insured"],nS:[140,158,"Spouse"],nD:[228,158,"Dependants"],nL1:[316,158,"Listed"],nL2:[316,176,"drivers"],
    sub:[180,222,"FSRA Q&A, OPCF 47R"]}},
  {say:"Three words to keep apart. A named insured is identified as an insured on the policy. A listed driver is identified as a driver of the insured car. A deemed named insured is treated as a named insured when SABS s. 3(7)(f) or (g) is met; it depends on the facts. One person can be both a listed driver and a deemed named insured.",
   on:{head:[180,30,"Named, deemed, listed"],pN:[60,96,null,"a"],pX:[180,96],pL:[300,96,null,"b"],
    nN1:[60,146,"Named"],nN2:[60,164,"insured"],nX1:[180,146,"Deemed named"],nX2:[180,164,"insured"],nL1:[300,146,"Listed"],nL2:[300,164,"driver"],
    sub:[180,202,"deemed: s. 3(7)(f) or (g), fact-specific"],sub2:[180,226,"one person can be listed + deemed"]}}],
 note:"FSRA's Q&A for insurers, with the SABS sections it names. The list of the nine optional benefits is in OAP 1, section 4.1.2.",
 source:src("OPCF 47R; Underwriting rules; Fleet Policies and Optional Accident Benefits")};

const RENEW={id:"fsra-renew",title:"An old policy renews after July 1, 2026",
 about:"Same cover, no time limit, change only in writing, no buy-back after opting out, and when the OPCF 47R is added.",
 height:240,
 parts:{head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},sub2:{kind:"text",size:"s"},arr:{kind:"text",size:"l"},
  old:{kind:"box",w:130,h:44,tone:"a"},ren:{kind:"box",w:140,h:44,tone:"b"},
  r1:{kind:"box",w:100,h:36,tone:"b"},r2:{kind:"box",w:100,h:36,tone:"b"},r3:{kind:"box",w:100,h:36,tone:"b"},
  pC:{kind:"person",tone:"a"},doc:{kind:"box",w:150,h:44,tone:"b"},
  mid:{kind:"box",w:150,h:40,tone:"a"},rnw:{kind:"box",w:150,h:40,tone:"a"},or:{kind:"text",size:"m"},
  car:{kind:"car",tone:"other"},
  l1:{kind:"text",size:"m"},l2:{kind:"text",size:"m"},l3:{kind:"text",size:"m"},l4:{kind:"text",size:"m"},l5:{kind:"text",size:"m"}},
 steps:[
  {say:"A policy that started before July 1, 2026 comes up for renewal after that date. What happens to its accident benefits?",
   on:{head:[180,34,"Renewal after Jul 1"],old:[90,118,"Old policy","a"],arr:[180,126,"→"],ren:[270,118,"Renewal"],
    sub:[90,162,"before July 1, 2026"],sub2:[270,162,"after July 1, 2026"]}},
  {say:"It renews with the same coverages and the same limits as the expiring policy.",
   on:{head:[180,34,"Same cover + limits"],old:[90,118,"Old cover","a"],arr:[180,126,"="],ren:[270,118,"Same cover"],
    sub:[180,180,"unless the customer agrees in writing"]}},
  {say:"There is no time limit. It keeps renewing on the pre-July 2026 coverages and limits until the customer agrees in writing to a change.",
   on:{head:[180,34,"No time limit"],r1:[62,112,"Renewal 1"],r2:[180,112,"Renewal 2"],r3:[298,112,"Renewal 3"],
    sub:[180,166,"same cover each time"],sub2:[180,192,"no end date for the old cover"]}},
  {say:"To change it, the customer and the insurer agree in writing. That is the SABS rule the Q&A points to.",
   on:{head:[180,34,"Change? In writing"],pC:[96,120],doc:[244,118,"In writing"],sub:[180,184,"SABS s. 2(1.0.2) and (1.0.3)"]}},
  {say:"If the customer opts out, there is no buy-back. From then on, only the coverages, limits and bundles offered after July 1, 2026 are available.",
   on:{head:[180,34,"Opt out: no buy-back"],old:[90,118,"Old cover","plain"],arr:[180,126,"→"],ren:[270,118,"New options","b"],
    sub:[90,162,"can't buy it back"],sub2:[270,162,"post-July 2026 only"]}},
  {say:"The OPCF 47R isn't added to these policies on July 1. It's added when the optional benefits change midterm, before renewal, or when the policy renews.",
   on:{head:[180,34,"47R: added later"],mid:[90,118,"Midterm change"],or:[180,124,"or"],rnw:[270,118,"At renewal"],
    sub:[180,168,"not required right away"],sub2:[180,194,"for policies from before July 1"]}},
  {say:"A customer who wants the new choices before renewal, for example when adding or substituting a car, must be able to get them. Insurers need a process for this.",
   on:{head:[180,34,"Before renewal?"],car:[90,124],arr:[180,124,"→"],ren:[270,118,"Options now"],
    sub:[90,166,"add or swap a car"],sub2:[270,166,"a process must exist"]}},
  {say:"Remember: same cover and limits, no time limit, change only in writing, no buy-back after opting out, and the 47R at a midterm change or at renewal.",
   on:{head:[180,30,"Remember"],l1:[180,72,"Same cover, same limits"],l2:[180,102,"No time limit"],l3:[180,132,"Change only in writing"],
    l4:[180,162,"Opted out: no buy-back"],l5:[180,192,"47R: midterm or renewal"]}}],
 note:"Renewal rules from FSRA's Q&A for insurers; the written-agreement rule is SABS s. 2(1.0.2) and (1.0.3).",
 source:src("Individual coverages, bundles and limits; OPCF 47R")};

const TWO={id:"fsra-47r",title:"OPCF 47R: two limits for the same benefit",
 about:"The Q&A's own example: $400 under your policy, $1,000 under your spouse's. Which applies?",
 height:214,
 parts:{head:{kind:"text",size:"l"},mid:{kind:"text",size:"m"},sub:{kind:"text",size:"s"},sub2:{kind:"text",size:"s"},sub3:{kind:"text",size:"s"},
  p:{kind:"person",tone:"plain"},A:{kind:"box",w:120,h:44,tone:"a"},B:{kind:"box",w:120,h:44,tone:"b"},
  cA:{kind:"text",size:"s"},cB:{kind:"text",size:"s"}},
 steps:[
  {say:"One person qualifies for income replacement under two policies: $400 under their own policy and $1,000 under their spouse's policy.",
   on:{head:[180,30,"Two limits, 1 claim"],p:[180,112],A:[70,104,"$400","a"],B:[290,104,"$1,000"],cA:[70,144,"own policy"],cB:[290,144,"spouse's policy"],
    sub:[180,192,"income replacement"]}},
  {say:"Which limit applies when they claim? FSRA expects the insurer to treat them fairly and in line with their rights under the OPCF 47R.",
   on:{head:[180,30,"Which one applies?"],p:[180,112],A:[70,104,"$400","a"],B:[290,104,"$1,000"],cA:[70,144,"own policy"],cB:[290,144,"spouse's policy"],
    sub:[180,192,"fair, under the OPCF 47R"]}},
  {say:"They get the level of coverage of the policy they are eligible under and chose to claim under. Illustration: eligible under the spouse's policy and claiming there means that policy's $1,000.",
   on:{head:[180,30,"The policy claimed"],p:[180,112],A:[70,104,"$400","plain"],B:[290,104,"$1,000","b"],cA:[70,144,"own policy"],cB:[290,144,"claims here"],
    sub:[180,180,"eligible + chose to claim here"],sub2:[180,202,"illustration"]}},
  {say:"Several cars on one policy? The OPCF 47R is a policy-level endorsement, but it may show vehicle details such as vehicle IDs, if the approach is fair and transparent and customers can reach the highest coverage available under the policy they claim under.",
   on:{head:[180,30,"Several cars?"],mid:[180,78,"Policy-level endorsement"],sub:[180,112,"may show vehicle IDs"],sub2:[180,140,"fair and transparent"],
    sub3:[180,168,"highest coverage available"]}}],
 note:"Both answers are in the OPCF 47R topic of FSRA's Q&A. The Q&A gives the $400 and $1,000 amounts; the last picture of step 3 is an illustration of its answer.",
 source:src("OPCF 47R")};

/* ---------- caregiver and housekeeping: before / after (flip cards) ---------- */
const FLIP=[
 ["Status","Mandatory","Optional"],
 ["Standard cover","Catastrophic impairment, with prescribed limits","All impairments: the legislated standard, with no prescribed limits"],
 ["The other choice","Non-catastrophic impairment, with prescribed limits: an optional buy-up","New business: a 'catastrophic impairment only' buy-down, if filed and approved (SABS s. 28 (1.1))"],
 ["Definitions","'Impairment' and 'catastrophic impairment'","The same definitions: not changed"]];
const NEWBIZ=["Must offer the legislated standard: all impairment.","All impairment costs more than catastrophic impairment only.",
 "Not every insurer will offer a catastrophic-only buy-down.","A quote defaulted to one option must default to all impairment."];
const CHOICES=[["Keep","the same level of coverage"],["New standard","coverage for all impairment"],["Opt out","decline Caregiver, or Housekeeping and Home Maintenance, entirely"]];

/* ---------- quoting: the checklist and the "can't" list ---------- */
const CHECK=["It's clear which coverages are optional, on the quote or offer.","The premium for each optional coverage or bundle is clear.",
 "Each optional coverage is briefly explained in plain language.","The customer knows all the optional coverages and limits offered, recommended or not.",
 "Online: easy to add or remove optional coverages without calling an agent or broker.","Unsure? Support is there to make a reasonable choice for the customer's profile."];
const CANT=[["Use underwriting rules to decline any optional accident benefit.",UW],
 ["Offer one bundle of all nine as the only choice.",IC],
 ["Stop customers from declining higher cost coverages, whatever the bundles.",IC],
 ["Put a time limit on renewing pre-July 2026 coverages and limits.",IC],
 ["Default a caregiver or housekeeping quote to catastrophic impairment only.",IC]];

/* ---------- sorter: allowed or not? [statement, allowed, why, cite] ---------- */
const SORT=[
 ["Quote a new customer the mandatory benefits plus the optional coverages you recommend.",true,"New business may be quoted with mandatory and recommended optional coverages or bundles, as long as the customer knows every option.",IC],
 ["Show one total for all optional coverages, with no price for each one.",false,"The premium for each optional coverage or bundle should be clear on the quote.",IC],
 ["Decline to sell income replacement to a driver through an underwriting rule.",false,"No underwriting decline rules for optional benefits: they are optional only for the insured to buy, and insurers must offer them.",UW],
 ["Offer only bundles, with enough choice, and let customers decline higher cost coverages.",true,"Bundles only are allowed if they fit consumer needs and give enough choice, and customers can decline higher cost coverages.",IC],
 ["Offer a single bundle of all nine coverages as the only choice.",false,"One bundle of all nine doesn't deliver the goal of more choice.",IC],
 ["Tell existing customers they can keep their pre-July 2026 cover for two more years only.",false,"There is no time limit: old policies keep renewing on the old cover until the customer agrees in writing to change.",IC],
 ["Change a renewing customer's benefits after a phone call, with nothing in writing.",false,"Existing policies renew with the same coverages and limits unless the customer agrees to a change in writing.",IC+"; SABS s. 2(1.0.2)"],
 ["Offer new business a 'catastrophic impairment only' caregiver buy-down that was filed and approved.",true,"Yes, as well as the required all impairment coverage.",IC+"; SABS s. 28 (1.1)"],
 ["Default a new business caregiver quote to 'catastrophic impairment only'.",false,"If a quote defaults to one option, it must be the legislated all impairment option.",IC],
 ["Make a customer who adds a car midterm, after July 1, 2026, wait until renewal for the new choices.",false,"If a customer asks for options before renewal, including at a vehicle addition or substitution, a process must be in place to give them.",IC],
 ["Set eligibility rules for new higher limits, in line with s. 238 of the Insurance Act and fair treatment.",true,"Allowed if they let a consumer decline a limit under s. 238 and fit the Insurance Act and FSRA's fair consumer principles.",UW+"; Insurance Act s. 238"]];

/* ---------- questions ---------- */
const QUIZ=[
 {q:"After July 1, 2026, which accident benefits are still mandatory?",
  o:["Income replacement, caregiver and housekeeping","Medical, rehabilitation and attendant care","Death and funeral benefits","None: all of them are optional"],a:1,
  yes:"Right: medical, rehabilitation and attendant care stay mandatory.",no:"Not yet. Try again, or look at the steps.",
  steps:["From July 1, 2026, all accident benefits <b>except medical, rehabilitation and attendant care</b> become optional. "+C(R47)+"","Income replacement, caregiver, housekeeping, death and funeral are among the nine that become optional. "+C(IC)+""]},
 {q:"A customer's policy started in March 2026 and renews in September 2026. The customer says nothing about accident benefits. What happens?",
  o:["It renews with the post-July 2026 defaults","It renews with the same coverages and limits as before","Optional benefits drop off until the customer chooses","The insurer picks a bundle for the customer"],a:1,
  yes:"Right: same coverages, same limits.",no:"Not yet. Try again, or look at the steps.",
  steps:["The changes apply to all customers, but an existing policy renews with the <b>same coverages and limits</b> as the expiring one. "+C(IC)+"","It changes only if the customer <b>agrees in writing</b>. <span class=\"xsec\">SABS s. 2(1.0.2)</span>"]},
 {q:"True or false: an insurer may let customers renew on their pre-July 2026 coverages for a set number of years only.",
  o:["True","False"],a:1,yes:"Right: false. There is no time limit.",no:"Not quite. Look at the steps.",
  steps:["The Q&amp;A: <b>there is no time limit</b>. "+C(IC)+"","Old policies keep renewing on pre-July 2026 coverages and limits until the customer agrees in writing to a change."]},
 {q:"Optional accident benefits apply only to four groups. Which person is NOT one of them?",
  o:["The named insured's spouse","A dependant of the named insured's spouse","A person listed as a driver of the insured car","Any passenger in the insured car"],a:3,
  yes:"Right: being a passenger isn't one of the four groups.",no:"Not yet. Try again, or look at the steps.",
  steps:["The four groups: the <b>named insured</b>, their <b>spouse</b>, the <b>dependants</b> of the named insured and of the spouse, and persons <b>listed as drivers</b>. "+C(R47+"; SABS s. 2(1.0.4)")+"","That's why FSRA encourages insurers to list every driver. "+C(R47)+""]},
 {q:"A customer opted out of optional accident benefits at the September 2026 renewal. A year later they want their old pre-2026 coverage back. What can they get?",
  o:["The old pre-2026 coverage, if they ask in writing","Only the coverages, limits and bundles available after July 1, 2026","Nothing: optional benefits can't be added again","The old coverage, at the next renewal only"],a:1,
  yes:"Right: no buy-back to the old cover.",no:"Not yet. Try again, or look at the steps.",
  steps:["A renewing customer who <b>opts out</b> is subject to the <b>post-July 2026</b> coverages, limits and bundles. "+C(IC)+"","So there is no buy-back to the pre-2026 coverages and limits."]},
 {q:"A new business quote on or after July 1, 2026 defaults the caregiver benefit to a single option. Which must it be?",
  o:["Catastrophic impairment only","All impairment, the legislated standard","Non-catastrophic impairment buy-up","No caregiver coverage"],a:1,
  yes:"Right: the default must be all impairment.",no:"Not yet. Try again, or look at the steps.",
  steps:["New business quotes must offer the legislated standard: <b>all impairment</b>. "+C(IC)+"","A 'catastrophic impairment only' buy-down may also be offered, if filed and approved, but <b>a single default must be all impairment</b>. "+C(IC)+""]},
 {q:"A policy took effect before July 1, 2026. When does the insurer add the OPCF 47R?",
  o:["Automatically on July 1, 2026","At a midterm change to optional benefits before renewal, or at renewal","Only when there is a claim","Never: the 47R is for new business only"],a:1,
  yes:"Right: at a midterm change or at renewal.",no:"Not yet. Try again, or look at the steps.",
  steps:["FSRA doesn't require the OPCF 47R to be added <b>right away</b> to policies effective before July 1, 2026. "+C(R47)+"","It is added for a <b>midterm change</b> to optional benefits before renewal, or <b>when the policy renews</b>. "+C(R47)+""]},
 {q:"True or false: an insurer may use an underwriting rule to decline the optional caregiver benefit for some drivers.",
  o:["True","False"],a:1,yes:"Right: false. No decline rules for optional accident benefits.",no:"Not quite. Look at the steps.",
  steps:["The coverages are optional <b>only for the insured to buy</b>. "+C(UW)+"","Under the SABS, insurers <b>must offer</b> these benefits, so no underwriting decline rules. "+C(UW)+""]},
 {q:"At a renewal after July 1, 2026, the Q&A lists three choices for caregiver and housekeeping benefits. Which is NOT one of the three?",
  o:["Keep the same level of coverage","Choose the new standard: all impairment","Opt out of the coverage entirely","Switch to a non-catastrophic only buy-up"],a:3,
  yes:"Right: that isn't one of the three.",no:"Not yet. Try again, or look at the steps.",
  steps:["The three choices: <b>keep</b> the same level, choose the <b>new all impairment standard</b>, or <b>opt out</b> entirely. "+C(IC)+"","The non-catastrophic buy-up was the optional choice <b>before</b> July 1, 2026. "+C(IC)+""]}];

/* ---------- CSS (once) ---------- */
function css(){if(document.getElementById("lw-fsra-css"))return;const s=document.createElement("style");s.id="lw-fsra-css";s.textContent=`
.lw-fsra{display:flex;flex-direction:column;gap:18px}
.lw-fsra .ompanel .xsec{white-space:normal}
.lw-fsra .xsec{font:600 13px var(--mono);color:var(--muted)}
.lw-fsra-intro{margin:0;color:var(--muted);max-width:70ch}
.lw-fsra-h{margin:0;font:800 20px var(--display);color:var(--ink);scroll-margin-top:calc(var(--navh,110px) + 10px)}
.lw-fsra-sec{display:flex;flex-direction:column;gap:10px;scroll-margin-top:calc(var(--navh,110px) + 10px)}
.lw-fsra-rem{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:0;padding:0;list-style:none}
.lw-fsra-rem li{background:var(--accent-soft);border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:3px}
.lw-fsra-rem b{font:800 20px var(--display);color:var(--accent);line-height:1.15}
.lw-fsra-rem span{font-size:15px;color:var(--ink);line-height:1.3}
.lw-fsra-rem small{font:600 11.5px var(--mono);color:var(--muted)}
.lw-fsra-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px}
.lw-fsra-seg{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:460px}
.lw-fsra-seg .btn{min-height:44px}
.lw-fsra-seg .btn[aria-pressed="false"]{background:transparent;color:var(--accent);border:1px solid var(--accent)}
.lw-fsra-frows{display:flex;flex-direction:column;gap:8px;perspective:900px}
.lw-fsra-frow{display:grid;grid-template-columns:130px 1fr;gap:10px;align-items:stretch}
.lw-fsra-flab{font:700 15px var(--display);color:var(--muted);align-self:center}
.lw-fsra-in{display:grid;transition:transform .6s ease;transform-style:preserve-3d}
.lw-fsra-face{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:10px;padding:10px 12px;font-size:16px;line-height:1.35;border:2px solid var(--line);background:var(--paper);display:flex;align-items:center}
.lw-fsra-face.af{transform:rotateY(180deg);border-color:var(--c-hab);background:var(--accent-soft)}
.lw-fsra-flip.after .lw-fsra-in{transform:rotateY(180deg)}
.lw-fsra-tag{font:600 12px var(--mono);color:var(--muted);display:block}
.lw-fsra-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.lw-fsra-mini{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--paper)}
.lw-fsra-mini h4{margin:0 0 6px;font:700 16px var(--display)}
.lw-fsra-mini ul,.lw-fsra-mini ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.lw-fsra-ch{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0;padding:0;list-style:none}
.lw-fsra-ch li{border:2px solid var(--c-hab);border-radius:10px;padding:8px 10px;background:var(--card)}
.lw-fsra-ch b{display:block;font:800 17px var(--display);color:var(--c-hab)}
.lw-fsra-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.lw-fsra-tick{width:100%;min-height:44px;display:grid;grid-template-columns:28px 1fr;gap:10px;align-items:center;text-align:left;background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:8px 12px;font:inherit;color:var(--ink);cursor:pointer}
.lw-fsra-tick .bx{width:24px;height:24px;border:2px solid var(--accent);border-radius:6px;display:grid;place-items:center;font-weight:800;color:var(--card)}
.lw-fsra-tick[aria-pressed="true"]{background:var(--ok-soft);border-color:var(--ok)}
.lw-fsra-tick[aria-pressed="true"] .bx{background:var(--ok);border-color:var(--ok)}
.lw-fsra-tick:focus-visible,.lw-fsra-seg .btn:focus-visible,.lw-fsra-sort .btn:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.lw-fsra-done{margin:0;font-weight:700}
.lw-fsra-done.ok{color:var(--ok)}
.lw-fsra-cant{background:var(--bad-soft);border-radius:10px;padding:10px 12px}
.lw-fsra-cant h4{margin:0 0 6px;font:700 16px var(--display);color:var(--bad)}
.lw-fsra-cant li{display:grid;grid-template-columns:22px 1fr;gap:8px}
.lw-fsra-cant li::before{content:"✕";color:var(--bad);font-weight:800}
.lw-fsra-sort .st{margin:0;font-size:18px;line-height:1.4;font-weight:600;min-height:3.2em}
.lw-fsra-sort .row{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:460px}
.lw-fsra-sort .btn{min-height:44px}
.lw-fsra-sort .fb{margin:0;padding:10px 12px;border-radius:10px}
.lw-fsra-sort .fb:empty{display:none}
.lw-fsra-sort .fb.ok{background:var(--ok-soft)} .lw-fsra-sort .fb.no{background:var(--bad-soft)}
.lw-fsra-sort .fb b{display:block}
.lw-fsra-sort .meta{margin:0;font:600 13px var(--mono);color:var(--muted)}
.lw-fsra-ins ul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.lw-fsra-quiz{display:flex;flex-direction:column;gap:12px}
.lw-fsra-quiz > div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:0 14px 14px}
.lw-fsra-quiz .xquiz{border-top:0}
@media (max-width:560px){.lw-fsra-frow{grid-template-columns:1fr;gap:4px}.lw-fsra-two,.lw-fsra-ch{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.lw-fsra-in{transition:none}}`;document.head.appendChild(s)}

/* ---------- build ---------- */
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function section(root,id,title,cite){const s=el("section","lw-fsra-sec");s.id=id;s.appendChild(el("h3","lw-fsra-h",title+(cite?" "+C(cite):"")));root.appendChild(s);return s}

function remember(s){const ul=el("ul","lw-fsra-rem");ul.setAttribute("aria-label","Key points to remember");
 REMEMBER.forEach(([b,t,c])=>{const li=el("li");li.append(el("b",null,null),el("span",null,null),el("small",null,null));
  li.children[0].textContent=b;li.children[1].textContent=t;li.children[2].textContent=c;ul.appendChild(li)});s.appendChild(ul)}

function map(s){const box=el("div","xpl");const inner=el("div","xbox");box.appendChild(inner);s.appendChild(box);
 window.XPL.TOOLS.oapmap(inner,{parts:MAP});
 // the shared map tool is written for OAP 1: give this one its own title and labels
 const t=inner.querySelector(".omtitle");if(t)t.textContent="FSRA Q&A: the July 1, 2026 changes";
 const svg=inner.querySelector(".omsvg");if(svg)svg.setAttribute("aria-label","Map of FSRA's Q&A on the July 1, 2026 changes. Choose a part to zoom in.");
 const all=inner.querySelector('[data-m="all"]');if(all)all.textContent="Whole map";
 const f=el("p","xsrc");f.textContent="Each line is a short version of FSRA's answer, with the Q&A topic it comes from.";inner.appendChild(f)}

function player(s,x){const h=el("div");s.appendChild(h);window.XPL.mount(h,x)}

function flip(s){const c=el("div","lw-fsra-card lw-fsra-flip");
 c.innerHTML=`<div class="lw-fsra-seg" role="group" aria-label="Show the rules"><button type="button" class="btn" data-w="b" aria-pressed="true">Before July 1, 2026</button><button type="button" class="btn" data-w="a" aria-pressed="false">On or after July 1, 2026</button></div>
<p class="xhint" aria-live="polite"></p><div class="lw-fsra-frows"></div>
<div class="lw-fsra-two"><div class="lw-fsra-mini"><h4>New business quote</h4><ul></ul></div><div class="lw-fsra-mini"><h4>At renewal: 3 choices</h4><ol class="lw-fsra-ch"></ol></div></div>
<p class="xhint">Customers must be told these benefits became optional and that new standards exist. A few customers may already have enhanced cover for both catastrophic and non-catastrophic impairment. ${C(IC)}</p>`;
 const rows=c.querySelector(".lw-fsra-frows"),hint=c.querySelector("p.xhint");
 FLIP.forEach(([lab,b,a],i)=>{const r=el("div","lw-fsra-frow");r.innerHTML=`<span class="lw-fsra-flab"></span><div class="lw-fsra-in" style="transition-delay:${i*.12}s"><div class="lw-fsra-face bf"><span><span class="lw-fsra-tag">Before</span><span class="v"></span></span></div><div class="lw-fsra-face af" aria-hidden="true"><span><span class="lw-fsra-tag">On or after</span><span class="v"></span></span></div></div>`;
  r.querySelector(".lw-fsra-flab").textContent=lab;r.querySelector(".bf .v").textContent=b;r.querySelector(".af .v").textContent=a;rows.appendChild(r)});
 const ul=c.querySelector(".lw-fsra-mini ul");NEWBIZ.forEach(t=>{const li=el("li");li.textContent=t;ul.appendChild(li)});
 const ol=c.querySelector(".lw-fsra-ch");CHOICES.forEach(([b,t],i)=>{const li=el("li");li.innerHTML=`<b>${i+1}. ${b}</b>`;li.append(t);ol.appendChild(li)});
 function set(after){c.classList.toggle("after",after);c.querySelectorAll("[data-w]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.w==="a")===after)));
  c.querySelectorAll(".bf").forEach(f=>f.setAttribute("aria-hidden",String(after)));c.querySelectorAll(".af").forEach(f=>f.setAttribute("aria-hidden",String(!after)));
  hint.textContent=after?"Showing: on or after July 1, 2026. Tap Before to flip back.":"Showing: before July 1, 2026. Tap the other button to flip the cards."}
 c.querySelector(".lw-fsra-seg").onclick=e=>{const b=e.target.closest("[data-w]");if(b)set(b.dataset.w==="a")};
 set(false);s.appendChild(c)}

function quoting(s){const c=el("div","lw-fsra-card");
 c.innerHTML=`<p class="xhint">New business may be quoted with the mandatory coverages plus recommended optional coverages or bundles. Tick each thing the quote does. ${C(IC)}</p><ul class="lw-fsra-list"></ul><p class="lw-fsra-done" aria-live="polite"></p>
<div class="lw-fsra-cant"><h4>Insurers can't</h4><ul class="lw-fsra-list"></ul></div>`;
 const [ul,cant]=c.querySelectorAll("ul"),done=c.querySelector(".lw-fsra-done");
 const upd=()=>{const n=ul.querySelectorAll('[aria-pressed="true"]').length;done.className="lw-fsra-done"+(n===CHECK.length?" ok":"");
  done.textContent=n===CHECK.length?"All 6: the quote meets FSRA's new business expectations.":`${n} of ${CHECK.length} ticked.`};
 CHECK.forEach(t=>{const li=el("li"),b=el("button","lw-fsra-tick");b.type="button";b.setAttribute("aria-pressed","false");b.innerHTML='<span class="bx" aria-hidden="true"></span><span></span>';
  b.lastChild.textContent=t;b.onclick=()=>{const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",String(on));b.firstChild.textContent=on?"✓":"";upd()};li.appendChild(b);ul.appendChild(li)});
 CANT.forEach(([t,ct])=>{const li=el("li");const sp=el("span");sp.textContent=t+" ";const x=el("span","xsec");x.textContent=ct;sp.appendChild(x);li.appendChild(sp);cant.appendChild(li)});
 upd();s.appendChild(c)}

function sorter(s){const c=el("div","lw-fsra-card lw-fsra-sort");
 c.innerHTML=`<p class="meta" aria-live="polite"></p><p class="st"></p><div class="row" role="group" aria-label="Your answer"><button type="button" class="btn" data-v="1">Allowed</button><button type="button" class="btn ghost" data-v="0">Not allowed</button></div><p class="fb" role="status"></p><button type="button" class="btn ghost" data-n hidden></button>`;
 const meta=c.querySelector(".meta"),st=c.querySelector(".st"),fb=c.querySelector(".fb"),nx=c.querySelector("[data-n]"),ans=[...c.querySelectorAll("[data-v]")];
 let i=0,score=0,answered=false;
 function show(){answered=false;const it=SORT[i];meta.textContent=`Statement ${i+1} of ${SORT.length} · right so far: ${score}`;st.textContent=it[0];fb.textContent="";fb.className="fb";
  ans.forEach(b=>{b.disabled=false});nx.hidden=true}
 ans.forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const it=SORT[i],ok=(b.dataset.v==="1")===it[1];if(ok)score++;
  fb.className="fb "+(ok?"ok":"no");fb.innerHTML="";const h=el("b");h.textContent=(ok?"Right: ":"Not quite: ")+(it[1]?"allowed.":"not allowed.");const w=el("span");w.textContent=it[2]+" ";const x=el("span","xsec");x.textContent=it[3];fb.append(h,w,x);
  ans.forEach(a=>{a.disabled=true});meta.textContent=`Statement ${i+1} of ${SORT.length} · right so far: ${score}`;
  nx.hidden=false;nx.textContent=i<SORT.length-1?"Next statement":`Done: ${score} of ${SORT.length}. Start again`;nx.focus()});
 nx.onclick=()=>{if(i<SORT.length-1)i++;else{i=0;score=0}show();ans[0].focus()};
 show();s.appendChild(c)}

function insurer(s){const c=el("div","lw-fsra-card lw-fsra-ins");
 c.innerHTML=`<p class="xhint">Insurer-side topics, in short. A broker mostly needs to know they exist.</p><ul></ul>`;
 const ul=c.querySelector("ul");
 [["Costing: FSRA looks at the total premium across all optional coverages. It sets no minimum-premium benchmark for small coverages; a rise on one is offset by cuts on others.",CO],
  ["Filing: an accelerated path (decision in 30 business days, file anytime) or the regular path (August to September window).",FP],
  ["A communication plan, including broker and agent training, is filed with the reform filing.",FP]].forEach(([t,ct])=>{const li=el("li");li.textContent=t+" ";const x=el("span","xsec");x.textContent=ct;li.appendChild(x);ul.appendChild(li)});
 s.appendChild(c)}

function quizzes(s){const w=el("div","lw-fsra-quiz");s.appendChild(w);QUIZ.forEach(z=>{const b=el("div");w.appendChild(b);window.XPL.quiz(b,z)})}

LAWS.add({id:"fsra",n:"5",title:"Optional accident benefits: FSRA's Q&A",sub:"Q&A on the July 1, 2026 changes",
 about:"What changed on July 1, 2026, who optional benefits cover, how old policies renew, and how to quote.",
 source:SRC,
 data:{REMEMBER,MAP,XPL:[BIG,RENEW,TWO],FLIP,SORT,QUIZ,CHECK,CANT},
 search:[
  {t:"July 1, 2026: which accident benefits are optional",a:"All but medical, rehabilitation and attendant care; for all customers.",at:"#lw-fsra-big"},
  {t:"Who optional accident benefits cover",a:"Named insured, spouse, dependants, listed drivers (SABS s. 2(1.0.4)).",at:"#lw-fsra-big"},
  {t:"Named insured, deemed named insured, listed driver",a:"The difference, from FSRA's fleet Q&A.",at:"#lw-fsra-big"},
  {t:"Renewal after July 1, 2026",a:"Same coverages and limits, no time limit, change only in writing, no buy-back.",at:"#lw-fsra-renew"},
  {t:"OPCF 47R: when it is added",a:"At a midterm change to optional benefits or at renewal.",at:"#lw-fsra-renew"},
  {t:"OPCF 47R: two limits for one benefit",a:"$400 under your policy, $1,000 under your spouse's: which applies?",at:"#lw-fsra-47r"},
  {t:"Caregiver and housekeeping benefits after July 1, 2026",a:"Optional; all impairments is the standard; 3 choices at renewal.",at:"#lw-fsra-care"},
  {t:"Quoting optional accident benefits",a:"Show which are optional, price each, explain in plain language, show all options.",at:"#lw-fsra-quote"},
  {t:"Bundles and underwriting rules for optional AB",a:"No decline rules; bundles need real choice.",at:"#lw-fsra-sort"}],
 render(host){css();const root=el("div","lw-fsra");host.appendChild(root);
  root.appendChild(el("p","lw-fsra-intro","This is FSRA's guidance for insurers and their brokers and agents, not a law. It explains how the SABS changes of July 1, 2026 work in practice. Each line shows the Q&A topic it comes from."));
  remember(section(root,"lw-fsra-rem","Remember"));
  map(section(root,"lw-fsra-map","The whole Q&A on one map"));
  player(section(root,"lw-fsra-big","The big picture",R47),BIG);
  player(section(root,"lw-fsra-renew","Renewing an existing policy",IC),RENEW);
  flip(section(root,"lw-fsra-care","Caregiver and housekeeping: before and after",IC));
  player(section(root,"lw-fsra-47r","OPCF 47R: two limits",R47),TWO);
  quoting(section(root,"lw-fsra-quote","Quoting new business: the checklist",IC));
  sorter(section(root,"lw-fsra-sort","Allowed or not?",IC+"; "+UW));
  insurer(section(root,"lw-fsra-ins","Costing and filing (insurer side)",CO+"; "+FP));
  quizzes(section(root,"lw-fsra-quiz","Practice questions"))}});
})();
