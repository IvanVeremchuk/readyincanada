// Everything on the exam, by topic. Each item: [chip label, title, plain-English meaning, questions that test it, lesson].
// The test filter is a regex on question text (+ options), optionally limited to one domain: {re:/.../, d:"hab"}.
// Whole words where a short word hides in others ("lien" is in "client"); the regress run (tools/regress.mjs) flags filters that match too widely.
const TOPICS=[
{d:"gen",name:"General",w:25,groups:[
 {h:"Principles",note:"The rules every policy is built on.",items:[
  ["Indemnity","Indemnity","After a covered loss the client is put back where they were before, no better and no worse. Nobody should profit from a claim.",/indemnit/i,1],
  ["Insurable interest","Insurable interest","You can only insure something whose loss would cost you money. For property, that interest must exist at the time of the loss.",/insurable interest/i,1],
  ["Utmost good faith","Utmost good faith","Both sides must be honest. The client must disclose every material fact (anything that would change the insurer's decision or price). Hiding one can void the policy.",/good faith|material fact|misrepresent|conceal/i,1],
  ["Subrogation","Subrogation","After paying a claim, the insurer steps into the client's shoes and can sue whoever caused the loss to get its money back. The client must not give that right away.",/subrogat/i,1],
  ["Contribution","Contribution","When two policies cover the same loss, the insurers share the payment, so the client isn't paid twice.",/contribution|other insurance|two (insurance )?policies|both policies/i,1],
  ["Proximate cause","Proximate cause","The main, unbroken cause of the loss decides whether it's covered. Follow the chain of events back to what set it off.",/proximate|chain of events|dominant cause/i,1],
  ["Salvage (insurer keeps what's left)","Salvage: a related right, not one of the six","After paying a total loss, the insurer can keep and sell what's left, like a written-off car, to get some money back. It follows from indemnity: the client can't keep both the payment and the damaged item.",/salvage|written.off|total loss/i,1],
  ["Peril vs hazard","Peril vs hazard (physical, moral)","A peril causes the loss: fire, theft, wind. A hazard makes a loss more likely or worse. Physical hazard is a thing (oily rags, bad wiring). Moral hazard is a person's dishonesty (inflating a claim).",/hazard/i,1]]},
 {h:"The market",note:"Who sells insurance and who carries the risk.",items:[
  ["Broker vs agent vs direct writer","Broker, agent or direct writer?","A broker works for the client and places business with many insurers (licensed by RIBO). An agent works for the insurer; a captive agent sells only one company (licensed by FSRA). A direct writer is an insurer selling straight to the public through its own staff, phone or website.",/captive|direct writer|exclusive agent|independent|\bagents?\b/i,1],
  ["Stock vs mutual","Stock or mutual insurer?","A stock insurer is owned by shareholders, who get the profits. A mutual insurer is owned by its policyholders, who may get dividends or lower premiums.",/mutual|stock (insurer|company|companies)|shareholder/i,1],
  ["Lloyd's","Lloyd's","A marketplace, not one insurance company. Groups of members (syndicates) take on risks, often unusual or very large ones, usually reached through a broker.",/lloyd/i,1],
  ["MGA","MGA: Managing General Agent","A firm that insurers authorize to underwrite and bind policies (and sometimes settle claims), often for specialty risks. Brokers place business through it.",/\bMGA\b|managing general/i,1],
  ["Reinsurance","Reinsurance","Insurance for insurers. An insurer passes part of a large risk, or many risks, to a reinsurer so one disaster can't sink it.",/reinsur/i,1],
  ["Facility Association","Facility Association","The auto insurer of last resort, for drivers who couldn't otherwise get auto insurance. Every insurer is a member (CAIA s. 7 (2), (3)).",/facility association|last resort|residual market/i,1],
  ["Loss ratio","Loss ratio","Claims divided by premiums. A 70% loss ratio means 70 cents of every premium dollar went to claims. Claims on top, premiums on the bottom.",/loss ratio/i,1]]},
 {h:"Regulators",note:"Who makes and enforces the rules.",items:[
  ["RIBO","RIBO: Registered Insurance Brokers of Ontario","Licenses, regulates and disciplines general insurance brokers in Ontario. Complaints about a broker go here.",{d:"gen",re:/\bRIBO\b/},2],
  ["FSRA","FSRA: Financial Services Regulatory Authority of Ontario","Regulates insurers and agents, approves auto rates and the auto policy, and enforces the Take All Comers rule.",/FSRA|Financial Services Regulatory/i,2],
  ["CCIR","CCIR: Canadian Council of Insurance Regulators","The national council of insurance regulators. Its Fair Treatment of Customers guidance means putting the customer's interests first at every step.",/CCIR|fair treatment/i,2],
  ["CISRO","CISRO: Canadian Insurance Services Regulatory Organizations","The national group of agent and broker regulators. It wrote the Code of Conduct for Insurance Intermediaries.",/CISRO|intermediar/i,2],
  ["IBAO (not a regulator)","IBAO: Insurance Brokers Association of Ontario","The brokers' trade association. It runs courses and lobbies for brokers, but it does not license or discipline anyone.",/IBAO|trade association/i,2],
  ["OmbudService","GIO: General Insurance OmbudService","Free help for a client who disputes an insurer's decision, after the insurer's own complaint process is finished.",/ombud|complain/i,2]]},
 {h:"Broker rules",note:"What you must and must not do as a broker.",items:[
  ["Level 1 = supervised","Level 1: acting under supervision","A Level 1 broker works for a RIBO-registered brokerage under the supervision of its Principal Broker. You can't run your own brokerage.",/level 1|supervis|principal broker/i,2],
  ["Trust account","Premiums are trust money","Money a client pays for a premium goes into a separate trust account. It can only pay the insurer or refund the client, never rent, salaries or other brokerage costs.",/trust (account|money|fund)/i,2],
  ["Disclose conflicts","Disclose conflicts of interest","Before recommending, tell the client anything that could bias you: an insurer owning part of the brokerage, commissions, contingent profit-sharing, fees.",/conflict|contingent|commission/i,2],
  ["No tied selling","No tied selling","You can't make buying one product a condition of buying another. Example: \"you only get this home policy if you also buy our auto policy.\"",/tied selling|condition of (buying|purchas|getting)/i,2],
  ["No negative option billing","No negative option billing","You can't charge a client for a product or change they didn't agree to, even if they could cancel it later.",/negative option/i,2],
  ["PIPEDA","PIPEDA: Personal Information Protection and Electronic Documents Act","Federal privacy law. Collect personal information only for a stated purpose, with consent, and keep it safe.",/PIPEDA|privacy|personal information/i,2],
  ["CASL","CASL: Canada's Anti-Spam Legislation","Get consent before sending commercial emails or texts, even to existing clients, and always include a way to unsubscribe.",/CASL|anti-spam|commercial electronic/i,2],
  ["E&O","E&O: Errors and Omissions insurance","Professional liability for a broker's own mistakes, such as forgetting an endorsement the client asked for.",/E&O|errors and omissions/i,2],
  ["CE every year","CE: Continuing Education","Licences renew every year (October 1 to September 30) and RIBO requires continuing education hours. Tracking them is your job.",/continuing education|\bCE\b|renew/i,2]]}]},

{d:"auto",name:"Auto",w:25,groups:[
 {h:"OAP 1 sections",note:"OAP 1 = Ontario Automobile Policy, the one standard car policy every Ontario insurer uses. Sections 3 to 7 are the coverages.",items:[
  ["3 · Liability","Section 3: Third-party liability","Injury or damage you cause to other people and their property. The legal minimum is $200,000; most people buy $1 or $2 million.",/third.party liability|section 3\b|\$200,000/i,3],
  ["4 · Accident benefits","Section 4: Accident benefits","Your own injuries (and your passengers', and pedestrians you hit), whoever caused the accident. The details are in SABS, the Statutory Accident Benefits Schedule.",/accident benefit|SABS|section 4\b|attendant care|income replacement|minor injury/i,3],
  ["5 · Uninsured auto","Section 5: Uninsured automobile","Injury caused by an uninsured or hit-and-run driver. Damage to your car is paid only if the uninsured driver is identified.",/uninsured|hit.and.run|section 5\b/i,3],
  ["6 · DCPD","Section 6: DCPD, Direct Compensation, Property Damage","Your own insurer pays for your car, for the part of the accident you didn't cause. Only for collisions in Ontario with another insured car.",/DCPD|direct compensation|section 6\b/i,3],
  ["7 · Your car","Section 7: Loss or damage to your car","Four choices. Collision: hitting something or rolling over. Comprehensive: almost everything else, such as theft, fire, hail, vandalism. All perils: both. Specified perils: only the listed ones (no vandalism).",/collision|comprehensive|all perils|specified perils|section 7\b/i,3]]},
 {h:"Endorsements (OPCF)",note:"OPCF = Ontario Policy Change Form: a numbered add-on that changes the OAP 1. Here they're grouped by what they do.",items:[
  ["28 · Reduce cover for a driver","OPCF 28: Reduction of Coverage for Named Persons","A named person can still drive, but the coverage is reduced when they do.",/(OPCF|form) ?28(?!A)\b|reduction of coverage/i,3],
  ["28A · Exclude a driver","OPCF 28A: Excluded Driver","Names a person who must not drive the car. If they drive anyway, the insurer pays only what the law requires and nothing for damage to the car.",/28A|excluded driver|exclude (a|the) (named )?driver/i,3],
  ["19 · Old form: stated value","OPCF 19: Limiting the Amount Paid for Loss or Damage","OPCF 19 is not in FSRA's current OPCF table (checked Dec 2026). It was the form that capped what's paid for your own car at a stated amount. To set a car's value today, see OPCF 19A, agreed value.",/(OPCF|form) ?19(?!A)\b|limiting the amount/i,3],
  ["19A · Agreed value","OPCF 19A: Agreed Value of Automobile","The insurer and client agree the car's value up front, usually from an appraisal (classic or antique cars), so there's no argument after a total loss.",/19A|agreed value/i,3],
  ["40 · Fire deductible","OPCF 40: Fire Deductible","Adds a deductible to fire losses on the car. Without it, OAP 1 takes no deductible for fire or lightning (7.3).",/(OPCF|form) ?40\b|fire and theft deductible/i,3],
  ["43 · No depreciation","OPCF 43 and 43A: Removing Depreciation Deduction","For a new car: a total loss is paid at new value, without taking off depreciation. 43A is the version for leased cars.",/(OPCF|form) ?43|depreciation deduction/i,3],
  ["5 · Rent or lease it out","OPCF 5: Permission to Rent or Lease","Allows the car to be rented or leased to someone else and extends coverage to the person leasing it.",/(OPCF|form) ?5\b|permission to rent|rent or lease/i,3],
  ["16 / 17 · Suspend / reinstate","OPCF 16 and 17: Suspension and Reinstatement","16 suspends coverage while the car is off the road, for example stored for winter. 17 puts the coverage back.",/(OPCF|form) ?1[67]\b|suspen|reinstat|stored for (the )?winter/i,3],
  ["20 · Rental car after a loss","OPCF 20: Loss of Use","Pays for a rental car or other transportation while your car is being repaired after a covered loss.",/(OPCF|form) ?20\b|loss of use|transportation replacement/i,3],
  ["27 · Cars you rent or borrow","OPCF 27: Liability for Damage to Non-owned Automobiles","Covers damage to a car you rent or borrow for personal use.",/(OPCF|form) ?27(?!B)\b|non-owned/i,3],
  ["27B · Business: non-owned cars in its care","OPCF 27B: Business Operations, Liability for Damage to Non-Owned Automobiles in Your Care, Custody or Control","Covers a business's liability for damage to cars it doesn't own that are in its care, custody or control.",/27B/i,5],
  ["23A · Lender's clause","OPCF 23A: Lienholder (Mortgage) Clause","Protects the bank or finance company that holds a loan on the car: it gets paid on a loss.",/\b23A\b|lienholder|\bliens?\b/i,3],
  ["39 · Old form: accident waiver","OPCF 39: Accident Waiver","OPCF 39 is not in FSRA's current OPCF table (checked Dec 2026). It was the accident waiver form: under the insurer's rules, the client's first at-fault accident didn't raise their rate.",/(OPCF|form) ?39\b|accident (rating )?waiver|forgiveness/i,3],
  ["44R · Family Protection","OPCF 44R: Family Protection","If the at-fault driver has too little liability insurance, your own policy tops it up, to your own liability limit.",/44R|family protection|underinsured/i,3],
  ["47R · Optional benefits","OPCF 47R: Optional accident benefits","Buys back accident benefits that stopped being mandatory in July 2026, such as income replacement.",/47R|optional (accident )?benefit/i,3],
  ["49 · DCPD opt-out","OPCF 49: Agreement Not to Recover","The client gives up DCPD (Section 6) for a lower premium, so nothing is paid for car damage they didn't cause.",/(OPCF|form) ?49\b|not to recover|opt.out/i,3]]},
 {h:"Rules and math",note:"How fault is split and the deadlines in every policy.",items:[
  ["Fault Determination Rules","Fault Determination Rules","Diagrams in a regulation that set each driver's share of fault. Example: rear-end = 100% the car behind. Used for DCPD and premiums, not for police charges.",/fault determination|rear.end|at.fault|% at fault|percent at fault/i,3],
  ["DCPD = damage × % not at fault","How DCPD is calculated","Your insurer pays your car damage times the share you didn't cause. $8,000 damage and you're 25% at fault: DCPD pays $6,000. Your 25% comes from collision coverage, minus the deductible.",/DCPD|direct compensation/i,3],
  ["OAP 1 on one page","OAP 1 on one page: a zoomable map (sections 3 to 7)","The whole Ontario auto policy as one picture: Liability, Accident Benefits, Uninsured Automobile, DCPD, the four Loss or Damage coverages, and how each deductible follows your % of fault. Zoom into any part for its rules, deadlines and the policy's own examples.",/\bOAP ?1\b.*\b(map|overview)\b|deductible.*%|% .*deductible/i,3,"oap-map"],
  ["Two policies, one accident","Two policies, one accident (OAP 1, section 2.3.2)","You have two cars on two policies and have an accident in a car that is on neither. The two policies share, in proportion to their limits. Together they never pay more than the highest limit.",/more than one policy|two (auto )?policies/i,3,"two-policies"],
  ["One policy, two names","One policy, two named insureds (OAP 1, section 3.3.4)","Two people are both named on one policy and sue each other. The insurer protects both, as if each had a separate policy. But they share one limit. Legal costs and post-judgment interest come on top.",/more than one named insured|(sue|suing|claims? (made )?against) each other/i,3,"one-policy-two-names"],
  ["Rented car: who pays first","A rented car: whose policy pays first (OAP 1, section 3.3.5)","Liability claims after an accident in a rented car: the renter's policy pays first, then the driver's, then the owner's (the rental company). Each pays up to its own limit.",/rent(ed|er|al)? (car|automobile)|rental company/i,3,"rented-car"],
  ["95% injuries, 5% car","Uninsured driver: 95% for injuries, 5% for the car (OAP 1, section 5.5)","A claim under Uninsured Automobile coverage for both injuries and car damage: injuries come first on 95% of the money, the car on 5%. Book example: $200,000 gives $190,000 and $10,000.",/95 ?%|5 ?% .*(car|automobile|property)|priority/i,3,"uninsured-95-5"],
  ["Who pays what","Who pays what after an accident (OAP 1, sections 3 to 7)","Liability pays others for what you caused. Accident Benefits pay your injuries whoever caused it. DCPD pays your car for the part you didn't cause; Collision, if bought, for your part. Uninsured Automobile is for a driver with no insurance or a hit and run.",{re:/who pays|which coverage/i,d:"auto"},3,"who-pays-what"],
  ["Statutory conditions","Statutory conditions","Rules written into every auto policy by law. Report material changes and cooperate on claims. To cancel for a missed payment, the insurer gives 10 days' notice in person or 30 days by registered mail; for any other reason, 5 or 15 days (OAP 1, 1.7.3 and 1.7.4). Proof of loss for the car within 90 days.",{re:/statutory condition|registered mail|proof of loss|cancel/i,d:"auto"},3]]},
 {h:"Laws and 2026 changes",note:"The laws behind the auto policy, including the July 2026 reform.",items:[
  ["$200,000 minimum","$200,000 minimum liability","The lowest third-party liability limit allowed in Ontario. Most people buy $1 million or $2 million.",/\$200,000|minimum (liability|limit)/i,3],
  ["Mandatory benefits (2026)","Mandatory accident benefits since July 2026","Only medical, rehabilitation and attendant care are mandatory: $65,000 for most injuries, $1,000,000 for catastrophic ones. Other benefits are optional.",/mandatory|\$65,000|catastrophic|2026/i,3],
  ["CAIA","CAIA: Compulsory Automobile Insurance Act","Every car on Ontario roads must be insured. Driving without insurance: a $5,000 to $25,000 fine on a first conviction (CAIA s. 2 (3)).",/CAIA|compulsory|without insurance/i,3],
  ["MVACF","MVACF: Motor Vehicle Accident Claims Fund","Pays victims when no insurance applies at all, for example a hit by an uninsured driver when the victim has no policy either.",/MVACF|claims fund/i,3],
  ["Take All Comers","Take All Comers","An auto insurer may refuse, cancel or not renew only on grounds it has filed with FSRA (Insurance Act s. 238 (1)).",/take all comers/i,3]]}]},

{d:"hab",name:"Habitational",w:25,groups:[
 {h:"Forms",note:"How wide the coverage is: which perils (causes of loss) are covered.",items:[
  ["Basic · named perils","Basic form: named perils","Covers only the perils listed in the policy, such as fire, wind and theft, for both the building and contents. Narrowest and cheapest.",/basic|named peril/i,4],
  ["Broad · mixed","Broad form","All risks on the building, named perils on the contents. The middle option.",/broad form|broad/i,4],
  ["Comprehensive · all risks","Comprehensive form: all risks","All risks on both building and contents: everything is covered unless the policy excludes it. Widest.",/comprehensive form|all risks/i,4]]},
 {h:"Policy types",note:"Which policy fits which person.",items:[
  ["Homeowners","Homeowners policy","For an owner who lives in the home: the house (A), detached structures (B), contents (C), living expenses (D), plus liability (E to H).",/homeowner/i,4],
  ["Tenant · no building","Tenant policy","For renters: contents, additional living expense and liability. No Coverage A, because the landlord insures the building.",{re:/tenant|renter/i,d:"hab"},4],
  ["Condo unit owner","Condo unit owner policy","The condo corporation insures the building. The unit owner insures contents, improvements they made (betterments), and their share of a loss assessment or the corporation's deductible.",/condo|unit owner|betterment|loss assessment/i,4],
  ["Seasonal / secondary","Seasonal and secondary homes","Cottages and second homes. Coverage is often narrower because nobody lives there full time, and vacancy rules matter more.",/seasonal|cottage|secondary/i,4]]},
 {h:"Coverages A to H",note:"A to D pay for property, E to H pay for liability to others. The deductible applies to A to D only.",items:[
  ["A · The house","Coverage A: Dwelling","The house itself and anything attached to it, including an attached garage.",{re:/coverage a\b|dwelling/i,d:"hab"},4],
  ["B · Garage, shed, fence","Coverage B: Detached private structures","Buildings not attached to the house: a detached garage, shed or fence.",{re:/coverage b\b|detached/i,d:"hab"},4],
  ["C · Belongings","Coverage C: Personal property (contents)","Furniture, clothes, electronics and other belongings, at home and, with limits, away from home.",/coverage c\b|personal property|contents/i,4],
  ["D · Hotel after a loss","Coverage D: Additional Living Expense (ALE)","The extra cost of living elsewhere, such as a hotel, while the home can't be lived in after a covered loss. Also lost rent if part of the home is rented out.",/coverage d\b|additional living|\bALE\b|fair rental/i,4],
  ["E · Liability","Coverage E: Legal liability","Injury or damage you accidentally cause to other people, at home or anywhere in the world. Never covers your own household.",/coverage e\b|legal liability|personal liability/i,4],
  ["F · Guest's medical bills","Coverage F: Voluntary medical payments","Medical costs of a guest hurt on your property, paid without anyone having to prove you're liable.",/coverage f\b|voluntary medical|medical payments/i,4],
  ["G · Damage to others' things","Coverage G: Voluntary payment for damage to property","Small damage you cause to someone else's things, paid without proving fault.",/coverage g\b|voluntary payment/i,4],
  ["H · Nanny or housekeeper","Coverage H: Voluntary compensation for residence employees","A nanny, housekeeper or other employee at your home who gets hurt while working for you.",/coverage h\b|residence employee|nanny|housekeeper|domestic/i,4]]},
 {h:"Watch-outs",note:"Where home claims most often go wrong.",items:[
  ["Water trio","Water trio: sewer, overland, ground water","Three water losses a standard home policy doesn't cover without an endorsement: sewer backup, overland water (flooding from outside) and ground water seeping in. Gradual leaks and mould are never covered.",/sewer|overland|ground water|seep|sump|mould|mold/i,4],
  ["Special limits → schedule","Special limits and scheduling","Jewellery, furs, cash, collectibles, bicycles and similar items have low caps, often only for theft. To insure full value, list (schedule) the item, usually with an appraisal.",/special limit|schedul|jewel|furs?\b|appraisal|bicycle/i,4],
  ["RC vs ACV","Replacement cost vs ACV (Actual Cash Value)","Replacement cost pays to replace with new items of like kind and quality. Actual cash value is replacement cost minus depreciation. Insure the home for its rebuild cost, not its market price.",/replacement cost|actual cash value|\bACV\b|depreciat/i,4],
  ["Co-insurance","Co-insurance","Insure for less than the required percentage of value and you share the loss. Payment = carried ÷ required × loss. $300,000 carried, $400,000 required, $40,000 loss: you get $30,000.",/co-?insurance/i,4],
  ["Vacancy 30 days","Vacancy: more than 30 days","Vacant more than 30 days in a row: cover is cut back or lost unless the insurer agreed to the vacancy. Vandalism, glass breakage and water damage stop being covered, and under many wordings nothing is covered. Freezing is covered only if someone checks the heat or the water is shut off and drained.",/vacan|unoccupied|freez/i,4],
  ["Material changes","Material changes","Tell the insurer about changes that affect the risk: renting part of the home, short-term rentals like Airbnb, a home business, renovations, a wood stove, a vacancy.",/material change|airbnb|short.term rental|home.based business|renovat|wood.?stove/i,4]]}]},

{d:"com",name:"Commercial",w:20,groups:[
 {h:"Property side",note:"The business's own things, and its income after a loss.",items:[
  ["Building","Building","The structure and permanent fixtures, insured for what it costs to rebuild, not market value.",{d:"com",re:/building/i},5],
  ["Equipment","Equipment","Machinery, furniture and fixtures the business owns or is responsible for.",{d:"com",re:/equipment(?! breakdown)|machinery|fixtures/i},5],
  ["Stock","Stock","Goods for sale, raw materials and work in progress. Valued at what the business paid (cost), not the selling price.",{d:"com",re:/\bstock\b|inventory|merchandise/i},5],
  ["Co-insurance","Co-insurance (commercial)","Same idea as home: insure too low and you share the loss. Commercial clauses are often 80 to 90%.",/co-?insurance/i,5],
  ["Blanket","Blanket coverage","One limit covering several buildings, or several kinds of property, together instead of a separate limit for each.",/blanket/i,5],
  ["Business interruption","BI: Business interruption","Pays lost profit and continuing expenses while the business is shut after an insured property loss, for the indemnity period.",/business interruption|\bBI\b|indemnity period|lost (profit|income)|gross (earnings|profit)/i,5],
  ["Extra expense","Extra expense","Pays the extra cost of staying open after a loss, such as temporary premises or overtime.",/extra expense/i,5],
  ["Equipment breakdown","Equipment breakdown","Sudden mechanical or electrical breakdown of boilers, machinery and electrical equipment. Most property policies exclude it.",/equipment breakdown|boiler|mechanical breakdown/i,5],
  ["Crime","Crime coverage","Money and securities, burglary, robbery, and employee dishonesty (3-D policy or fidelity bond). An employee stealing is never burglary or robbery coverage.",/crime|3-D|employee dishonesty|fidelity|burglary|robbery|forgery/i,5]]},
 {h:"Liability side",note:"Claims from other people against the business.",items:[
  ["CGL","CGL: Commercial General Liability","The main business liability policy. It excludes owned vehicles and professional advice.",{re:/CGL|commercial general liability/i,d:"com"},5],
  ["A · Injury and damage","CGL Coverage A: Bodily injury and property damage","Injury to people or damage to their property caused by the business's premises, operations or products.",{d:"com",re:/coverage a\b|bodily injury/i},5],
  ["B · Personal and advertising","CGL Coverage B: Personal and advertising injury","Libel, slander, false arrest, invasion of privacy, copying someone's advertising idea.",/personal and advertising|libel|slander|false arrest/i,5],
  ["C · Medical payments","CGL Coverage C: Medical payments","Medical costs of people hurt on the business's premises, paid without proving fault.",{d:"com",re:/coverage c\b|medical payments/i},5],
  ["D · Tenants' legal liability","CGL Coverage D: Tenants' legal liability","Damage a business causes to the premises it rents, such as a fire it starts.",/tenants'? legal liability/i,5],
  ["Products-completed operations","Products-completed operations","Injury or damage caused by a product after it's sold, or by work after it's finished. Example: a contractor's faulty wiring starts a fire a month later.",/products|completed operations/i,5],
  ["Umbrella","Umbrella liability","Extra liability limits on top of the CGL, auto and other liability policies.",/umbrella|excess liability/i,5]]},
 {h:"Professional and cyber",note:"Mistakes in advice, management decisions, and data.",items:[
  ["Occurrence vs claims-made","Occurrence vs claims-made","Occurrence: covers injury that happens during the policy, whenever the claim comes. Claims-made: covers claims made during the policy, for work after the retroactive date.",/occurrence|claims-made/i,5],
  ["Retro date","Retroactive date","On a claims-made policy, work done before this date isn't covered.",/retro/i,5],
  ["Tail","Tail: extended reporting period","Extra time after a claims-made policy ends, for example on retirement, to report claims about past work.",/tail|extended reporting/i,5],
  ["E&O","E&O: Errors and Omissions","Professional liability for mistakes in advice or services, such as for brokers, accountants and consultants.",{d:"com",re:/E&O|errors and omissions|professional liability|malpractice/i},5],
  ["D&O","D&O: Directors and Officers liability","Protects a company's directors and officers against claims about their management decisions.",/D&O|directors and officers/i,5],
  ["Employment practices","Employment practices liability","Claims by employees for wrongful dismissal, discrimination or harassment.",/employment practices|wrongful dismissal|harass|discriminat/i,5],
  ["Cyber","Cyber (first- and third-party)","First-party: the business's own costs after a hack, such as data recovery, ransom and lost income. Third-party: claims from people whose data was exposed.",/cyber|data breach|ransom|hack/i,5]]},
 {h:"Auto and specialty",note:"Business vehicles and policies for special situations.",items:[
  ["OAP 1 / fleet","Commercial vehicles on the OAP 1","Business vehicles go on the OAP 1 (Ontario Automobile Policy), rated one by one or as a fleet.",/fleet|commercial (auto|vehicle)/i,5],
  ["OAP 4 · garage","OAP 4: Ontario Garage Automobile Policy","For car dealers, repair shops and parking lots. Covers customers' cars in their care.",/OAP ?4|garage/i,5],
  ["SPF 6 · non-owned","SPF 6: Standard Policy Form 6, non-owned automobile","Covers the business's liability when employees drive their own or rented cars on business.",/SPF ?6|non-owned/i,5],
  ["OPCF 27B","OPCF 27B: Business Operations, Liability for Damage to Non-Owned Automobiles in Your Care, Custody or Control","Covers a business's liability for damage to cars it doesn't own that are in its care, custody or control.",/27B/i,5],
  ["CVOR","CVOR: Commercial Vehicle Operator's Registration","Needed for trucks over 4,500 kg and for buses.",/CVOR/i,5],
  ["Builders' risk","Builders' risk","Covers a building while it's under construction, for the owner and contractors.",/builders'? risk|under construction|course of construction/i,5],
  ["Floaters","Floaters (inland marine)","Cover property that moves from place to place, such as contractors' tools and equipment.",/floater|contractor'?s'? equipment|tools/i,5],
  ["Cargo","Cargo","Covers goods while they're being transported.",/cargo|in transit|transportation/i,5],
  ["Bonds","Surety bonds","Three parties: the principal does the work, the obligee is protected, the surety guarantees it. A bond is not insurance for the principal.",/bond|surety|obligee/i,5],
  ["Trade credit","Trade credit insurance","Covers a business when its customers don't pay what they owe.",/trade credit|accounts receivable|credit insurance/i,5]]}]},

{d:"trv",name:"Travel",w:5,groups:[
 {h:"Products",note:"What a travel policy can cover.",items:[
  ["Emergency medical","Emergency medical","Emergency hospital and doctor bills outside your home province, above what OHIP (Ontario Health Insurance Plan) pays.",{d:"trv",re:/emergency|hospital|medical/i},6],
  ["Trip cancellation","Trip cancellation","Before you leave: pays back prepaid, non-refundable costs if a covered reason stops the trip.",{d:"trv",re:/cancel/i},6],
  ["Trip interruption","Trip interruption","After you leave: pays to come home early, or to catch up with the trip, for a covered reason.",{d:"trv",re:/interrupt/i},6],
  ["Baggage","Baggage","Lost, stolen or damaged luggage and personal items during the trip, with per-item limits.",/baggage|luggage/i,6],
  ["Single vs multi-trip","Single-trip or multi-trip","Single-trip covers one trip. Multi-trip (annual) covers many trips in a year, each up to a set number of days.",/multi.trip|annual|single.trip/i,6],
  ["Top-up","Top-up","Extends an existing plan, such as an annual plan or workplace benefits, for the extra days of a longer trip.",/top.up/i,6],
  ["Visitors to Canada","Visitors to Canada","Emergency medical coverage for people visiting Canada, who have no provincial health plan.",/visitor/i,6]]},
 {h:"Watch-outs",note:"Where travel claims most often go wrong.",items:[
  ["Pre-existing and stability","Pre-existing conditions and the stability period","A condition that existed before the trip is covered only if it was stable for the set period, often 90 or 180 days: no new medication, dose change or new symptoms.",/pre-existing|stab/i,6],
  ["Medical questionnaire","Medical questionnaire","Answer every question exactly. A wrong answer can void the coverage when you claim.",/questionnaire/i,6],
  ["Call assistance first","Call the assistance company first","In an emergency, call the assistance company before treatment, or as soon as you can. Not calling can reduce what's paid.",{d:"trv",re:/assistance|call/i},6],
  ["Advisories","Travel advisories","If a government travel advisory was in place before you left, related claims are excluded.",/advisor/i,6],
  ["OHIP 212 days","OHIP: the 212-day rule","OHIP (Ontario Health Insurance Plan) lets you be away up to 212 days in 12 months. Longer can cost you OHIP coverage, and most travel plans need valid OHIP.",/OHIP|212/i,6]]}]}
];
