/* Animated step-by-step explainers. Loaded after extras.js.
   To add one: add an entry to EXPLAINERS, then put <div data-explainer="its-id"></div> in a lesson.
   It also shows up on the Practice page by itself; a topic in topics.js can point to it (6th value).

   parts:  things that can be on the picture. kind: "car", "person", "box" (w, h), "text" (size s | m | l), "brace" (w), "burst".
   steps:  say = the caption, also read aloud. on = which parts are visible: id:[x, y, text, tone]. Parts not listed fade out.
   The picture is 360 wide; x and y are the middle of each part. Tones: a, b, other, plain.
   film:   optional short video (src, poster, t = heading, info). It loads only when someone taps play.
   tool:   optional "try it yourself" part below the steps; type names a function in TOOLS (oapmap, priority, gap44, fault). An explainer can be only a tool, with no steps.
   quiz:   one question with its steps hidden until asked. Answers here are not saved in the learner's progress.
   manual: true = no "Play all steps": only Back and Next step, and the voice (Listen) starts off.
   one: true = one screen that plays itself: every step's words under the picture, each lit in turn (task 266).
   Extra part kinds: "road" (w, h, lanes; dashed lines between lanes). A car with lamp:1 shows its front.
   An on entry may have a 5th value: the turn in degrees (90 = the car's front points down).
   asks:   which questions show this explainer under their explanation: {d:[areas], re:/words in the question or its answer/ or a list that must all match, not:/words that rule it out/}. */
const EXPLAINERS=[
{id:"oap-map",d:"auto",
 title:"OAP 1 on one page: zoom in to any part",
 sub:"OAP 1, sections 3 to 7",
 about:"The whole Ontario auto policy as one picture: liability, accident benefits, uninsured automobile, DCPD, the four Loss or Damage coverages, and how deductibles follow your % of fault. Tap or pinch to zoom in.",
 tool:{type:"oapmap",label:"zoomable map",
  // plain words for every line (l) and example (e) of each part, from the same section; k: the line ("l2") or example ("e0") each chip points to.
  // Only facts and numbers the part's own lines and examples already give.
  plain:{
   liab:{k:["l0","l0","l0","l2"],
    l:["If the law says you must pay someone you hurt, or whose car or things you damaged, your insurer pays them for you. It stops at your limit: the most it will pay, shown on your Certificate.",
     "It protects you, and also anyone driving your car with your OK.",
     "After any accident, write to your insurer within 7 days and give all the details.",
     "Driving a car you don't own, with two policies of your own (one on each of your cars)? They split the bill by their limits. Together they never pay more than the biggest single limit.",
     "Two people named on the same policy who sue each other don't get a limit each: they have one between them.",
     "You crash a rented car: the policy of whoever rented it pays first, then the driver's policy, and the owner's policy last."],
    e:["One $500,000 limit for both owners together: the insurer pays $500,000 at most, not $800,000, plus legal costs and interest after the judgment."]},
   ab:{k:["l0","l3","l4"],
    l:["If you are hurt in a car accident, your own policy pays these benefits. It doesn't matter who caused the accident.",
     "Every policy has three: medical, rehabilitation (help to recover) and attendant care (a person who helps look after you).",
     "Anything more than the standard benefits is optional: you pay extra to add it.",
     "Tell your insurer about the accident within 7 days. If you can't, tell them as soon as you can.",
     "The insurer sends you an application form. Fill it in and send it back within 30 days of getting it.",
     "Late, but with a good reason? You can still get the benefits; the money may just come later."]},
   unins:{k:["l1","l3","l6"],
    l:["Hurt by a driver with no insurance, or by a driver who drove off and was never found? Your own policy pays for your injuries.",
     "Your car is paid only when you know who the uninsured driver is. The most is $25,000 for the car and what was in it together, and you pay the first $300.",
     "A hit-and-run driver who is never found: this part pays nothing for your car. Your Loss or Damage cover may pay instead.",
     "Injuries and your car in one claim, for more than the limit: injuries come first on 95% of the money, your car first on 5%. With $200,000: $190,000 first for injuries, $10,000 first for the car. The rule matters only when the claims are more than the limit.",
     "The most this part pays is the minimum liability limits.",
     "Hurt by an uninsured driver? Write to your insurer within 30 days of the accident, and send the proof within 90 days of it. If you can't, as soon as you can after.",
     "Hurt in a hit and run: call the police within 24 hours, and give your insurer a written statement within 30 days."],
    e:["Injuries $350,000 and a $20,000 car, but the money stops at $200,000. Injuries come first on 95% ($190,000), the car first on 5% ($10,000), though the car was worth $20,000."]},
   dcpd:{k:["l0","l1","l2","l5"],
    l:["When another driver damages your car in Ontario, you claim from your own insurer, not theirs. It pays for the car, what was in it, and the time you can't use it.",
     "It works only if at least one other car in the accident has insurance.",
     "It pays the part that wasn't your fault: 25% your fault, so it pays 75%. The Fault Determination Rules decide the %.",
     "You pay only part of your deductible: the same % as the part you're not at fault for. A $300 deductible at 75% not at fault: you pay $225. You can't sue anyone for it.",
     "Two accidents mean two claims and two deductibles. Two cars damaged mean one deductible each.",
     "You can tell your insurer in writing that you don't want DCPD (OPCF 49). Then you have no DCPD, and the insurer can't offer you Collision or Upset.",
     "Tell your insurer in writing within 7 days. If they ask, give a statutory declaration (a formal written statement you declare to be true) within 90 days."],
    e:["The other driver caused it all, and your $12,000 car is a total loss: you get the whole $12,000, minus your $500 deductible: $11,500.",
     "Your $12,000 car is a total loss and you caused 25%, so DCPD pays 75%: $9,000 of the $12,000, minus 75% of the $300 deductible ($225). You get $8,775."]},
   ld:{k:[],
    l:["Cover for your own car is optional. You pick one of four kinds, and your choice is printed on your Certificate.",
     "It pays only for damage DCPD doesn't pay, or for all of it if you said no to DCPD.",
     "If you are covered for fire or lightning, a fire or lightning claim has no deductible: you pay nothing yourself.",
     "Tell your insurer in writing within 7 days. If they ask, give a statutory declaration (a formal written statement you declare to be true) within 90 days."]},
   sp:{k:["l0","l0"],
    l:["Pays only for the causes on its list, like fire, theft, lightning, wind or hail. A cause that isn't on the list isn't covered.",
     "If someone you live with steals the car, or a worker whose job is to drive or fix it, it isn't covered."]},
   comp:{k:["l2"],
    l:["Pays for loss or damage to your car other than hitting something or tipping over.",
     "The policy's exclusions still apply. For example, theft by someone you live with isn't covered.",
     "Covers everything on the Specified Perils list, plus things like falling or flying objects and vandalism."]},
   col:{k:["l2","l0"],
    l:["Pays when your car hits something or tips over. Something includes the ground, things in or on it, and a car hooked to yours.",
     "If you said no to DCPD, the insurer can't sell you Collision or Upset.",
     "When DCPD pays the part you didn't cause, Collision pays the part you did cause, and its deductible counts only at that same %. 25% your fault with a $500 deductible: you pay $125."],
    e:["All your fault, so DCPD pays nothing. The $12,000 car is a total loss: Collision pays $12,000 minus the $500 deductible: $11,500."]},
   ap:{k:["l1"],
    l:["All Perils is Collision or Upset and Comprehensive in one.",
     "Unlike the other three, it also covers theft by someone you live with, or by a worker who drives or fixes the car."]},
   ded:{k:["e0","e1","e2"],
    l:["The deductible is the part of each claim you pay yourself. The insurer pays the rest. Your amount is on your Certificate.",
     "DCPD pays your not-at-fault %, and its deductible counts only at that same %. 75% not at fault, $300 deductible: you pay $225.",
     "Collision pays your at-fault %, and its deductible counts only at that same %. 25% at fault, $500 deductible: you pay $125.",
     "At 25% at fault the two covers split the damage 75 / 25, and each one's deductible counts only at its own %.",
     "Every claim has its own deductible, and so does every car.",
     "If your car and things inside it are both damaged, the DCPD deductible comes off the car's money first.",
     "If you are covered for fire or lightning, a fire or lightning claim has no deductible: you pay nothing yourself."],
    e:["A $12,000 car, a total loss: 75% of $12,000 is $9,000. 75% of the $300 deductible is $225. You get $9,000 − $225 = $8,775.",
     "Things in the car count too: a rented sander worth $600. 75% of $600 is $450, minus 75% of the $500 deductible ($375): you get $75.",
     "Both covers on $5,000 of damage: DCPD gives $3,525 and Collision gives $1,125, so you get $4,650."]}},
  // r = [x, y, w, h] on a picture 1000 wide; its height follows the lowest part. lines and ex: [text, section]. go: explainers to open.
  parts:[
   {id:"liab",t:"Liability",s:"Section 3",tone:"a",r:[20,100,470,420],one:"Pays others you hurt, or whose property you damage",
    keys:["Others' injuries","Others' property","Up to your limit","Tell in writing: 7 days"],
    lines:[["Pays what the law holds you or another insured person responsible for: other people's injury or death, and damage to their property, up to your limit.","3.3"],["Covers you, and anyone using your car with your consent.","3.2"],["Tell the insurer in writing within 7 days of any incident, with full details.","3.4"],["Your two cars on two policies, and an accident in a car you don't own: the policies split it by the size of their limits, and never pay more than the highest limit.","2.3.2"],["Two named insureds who sue each other have one limit between them.","3.3.4"],["Rented car: the renter's policy pays first, then the driver's, then the owner's.","3.3.5"]],
    ex:[["Van policy $500,000. The two owners win $300,000 and $500,000 against each other. The insurer pays at most $500,000, plus legal costs and post-judgment interest.","3.3.4"]],
    go:["two-policies","one-policy-two-names","rented-car","who-pays-what"]},
   {id:"ab",t:"Accident Benefits",s:"Section 4",tone:"b",r:[510,100,470,420],one:"Your injuries, whoever caused the accident",
    keys:["Whoever caused it","Tell in 7 days","Form: 30 days after you get it"],
    lines:[["Benefits if you are injured, regardless of who caused the accident.","Section 4"],["The standard benefits are medical, rehabilitation and attendant care benefits.","4.1.1"],["You can buy optional benefits on top.","4.1.2"],["Tell the insurer within 7 days of the accident, or as soon as possible after that.","4.2.1"],["Send the completed application within 30 days of receiving it.","4.2.1"],["Missed a time limit for a good reason? You may still get benefits, but payment may be delayed.","4.2.1"]],
    go:["who-pays-what"]},
   {id:"unins",t:"Uninsured Automobile",s:"Section 5",tone:"b",r:[20,540,470,420],one:"Injuries from a driver with no insurance, or a hit and run",
    keys:["Car: $25,000 max, identified driver","95% / 5%","Police: 24 hours"],
    lines:[["Injuries caused by an uninsured or an unidentified (hit-and-run) car.","5.2.1"],["Your car: only if the uninsured driver is identified, up to $25,000 for the car and its contents, after a $300 deductible.","5.2.3, 5.7.1"],["Hit-and-run damage to your car is not covered here; Loss or Damage coverage may help.","5.2.3"],["Injuries and car in one claim: injuries come first on 95% of the money, the car on 5%.","5.5"],["Never more than the minimum liability limits.","5.7.1"],["Injury claim: written notice within 30 days of the accident, evidence within 90 days.","5.3.4"],["Hurt in a hit and run: report to the police within 24 hours, and give a written statement within 30 days.","5.3.5"]],
    ex:[["Minimum liability limit $200,000. Injuries $350,000 and a $20,000 car: $190,000 for injuries, $10,000 for the car. So the car gets $10,000, not its $20,000 value.","5.5"]],
    go:["uninsured-95-5","who-pays-what"]},
   {id:"dcpd",t:"DCPD",s:"Section 6",tone:"other",r:[510,540,470,420],one:"Your car, for the part you did not cause",
    keys:["Ontario only","Other car insured","% NOT at fault","Elect out in writing (OPCF 49)"],
    lines:[["Direct Compensation – Property Damage: your own insurer pays for your car, its contents and loss of use, when another person's car caused it, in Ontario.","6.1"],["At least one other car in the accident must be insured.","6.1"],["It pays the % you were not at fault. Fault comes from the Fault Determination Rules.","6.4.1"],["Deductible: the amount on your Certificate × the % you were not at fault. You can't sue anyone for it.","6.4.2"],["A separate claim and deductible for each accident, and for each car.","6.4.2"],["Elect out in writing: no DCPD at all, and the insurer can't offer you Collision or Upset.","6.1"],["Notify in writing within 7 days; statutory declaration within 90 days if asked.","6.5"]],
    ex:[["Other driver 100% at fault, $12,000 car, total loss, deductible $500: you get $11,500.","6.4.2"],["You 25% at fault, $12,000 car, total loss, deductible $300: $9,000 − $225 = $8,775.","6.4.2"]],
    go:["who-pays-what"]},
   {id:"ld",t:"Loss or Damage",s:"Section 7",tone:"other",r:[20,980,470,790],one:"Optional cover for your own car. You choose one of four:",keys:[],
    lines:[["Optional cover for loss of or damage to your own car. Your choice shows on the Certificate.","7.1.2"],["It applies only to damage DCPD doesn't cover, or after you elected out of DCPD.","7.1.1"],["Loss or Damage: no deductible for fire or lightning, if you are insured for them.","7.3"],["Notify in writing within 7 days; statutory declaration within 90 days if asked.","7.5"]],
    go:["who-pays-what"]},
   {id:"sp",t:"A. Specified Perils",s:"7.1.2",tone:"other",in:"ld",r:[44,1130,205,295],one:"Only the perils on its list",keys:["Fire, theft","Hail, lightning"],
    lines:[["Only these: fire; theft or attempted theft; lightning, windstorm, hail or rising water; earthquake; explosion; riot or civil disturbance; falling or forced landing of aircraft or parts of aircraft; a transport carrying the car that strands, sinks, burns, derails or collides.","7.1.2"],["Theft by someone in your household, or by an employee whose duties include driving, maintaining or repairing the car, is not covered.","7.2.3"]]},
   {id:"comp",t:"B. Comprehensive",s:"7.1.2",tone:"other",in:"ld",r:[261,1130,205,295],one:"All but collision or upset; 7.2 exclusions apply",keys:["Vandalism"],
    lines:[["Losses other than those Collision or Upset covers.","7.1.2"],["The exclusions in 7.2 still apply: for example, no cover when someone in your household, or an employee whose duties include driving, maintaining or repairing the car, steals it.","7.2.3"],["Includes the specified perils, falling or flying objects, missiles and vandalism.","7.1.2"]]},
   {id:"col",t:"C. Collision or Upset",s:"7.1.2",tone:"other",in:"ld",r:[44,1437,205,295],one:"Hits an object or tips over",keys:["Your at-fault %","Ground counts"],
    lines:[["Your car collides with another object or tips over. Object includes the ground, things in or on it, and a car attached to yours.","7.1.2"],["Can't be issued or offered if you elected out of DCPD.","7.1.2"],["When DCPD also applies, it pays your at-fault %, minus that % of the Collision deductible.","7.3"]],
    ex:[["You 100% at fault, $12,000 car, total loss, Collision deductible $500: DCPD pays nothing, Collision pays $11,500.","7.3"]],
    go:["who-pays-what"]},
   {id:"ap",t:"D. All Perils",s:"7.1.2",tone:"other",in:"ld",r:[261,1437,205,295],one:"Collision and Comprehensive together",keys:["Household theft"],
    lines:[["Collision or Upset and Comprehensive together.","7.1.2"],["Also covers theft by someone in your household, or by an employee who drives, uses, services or repairs the car.","7.1.2"]]},
   {id:"ded",t:"Deductibles and your % of fault",s:"6.4, 7.3",tone:"a",r:[510,980,470,790],one:"Each cover pays its own % of the damage; its deductible counts only at that same %",
    bar:true,keys:["DCPD: $9,000 − $225 = $8,775","Sander: $450 − $375 = $75","Both: $3,525 + $1,125 = $4,650"],
    lines:[["Deductible: the amount you agree to pay yourself toward each claim. It is on your Certificate. The insurer pays only the damage above it.","6.4.2, 7.3"],["DCPD pays the % you were NOT at fault, minus that % of the DCPD deductible.","6.4.1, 6.4.2"],["Collision pays the % you WERE at fault, minus that % of the Collision deductible.","7.3"],["So at 25% at fault: DCPD pays 75% of the damage minus 75% of its deductible; Collision pays 25% minus 25% of its deductible.","6.4.2, 7.3"],["A deductible applies each time you claim, and to each car.","6.4.2, 7.3"],["Car and contents in one claim: the DCPD deductible comes off the car first.","6.4.2"],["Loss or Damage: no deductible for fire or lightning, if you are insured for them.","7.3"]],
    ex:[["$12,000 car, 25% at fault, DCPD deductible $300: $9,000 − $225 = $8,775.","6.4.2"],["Rented floor sander worth $600, 25% at fault, DCPD deductible $500: $450 − $375 = $75.","6.4.2"],["$5,000 damage, 25% at fault. DCPD (deductible $300 × 75 ÷ 100 = $225): $3,750 − $225 = $3,525. Collision (deductible $500 × 25 ÷ 100 = $125): $1,250 − $125 = $1,125. You get $4,650.","7.3"]],
    go:["who-pays-what"]}]},
 note:"Every line is a short version of the policy text, with its section. Your own limits (the most the insurer will pay) and deductibles (the part you pay yourself) are on your Certificate of Automobile Insurance: the page that lists your car, your coverages and your premiums. You don't need to open the PDF below now.",
 source:{t:"RIBO's exam reference (a PDF, Dec 1, 2026), OAP 1 sections 2.3.2 to 7.5",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"two-policies",d:"auto",
 title:"Two policies, one accident: who pays what?",
 sub:"OAP 1, section 2.3.2",
 about:"Under more than one policy: how your two policies split the bill when you have an accident in a friend's car.",
 height:240,
 parts:{
  nameA:{kind:"text",size:"s"},sumA:{kind:"text",size:"l",tone:"a"},carA:{kind:"car",tone:"a"},
  nameB:{kind:"text",size:"s"},sumB:{kind:"text",size:"l",tone:"b"},carB:{kind:"car",tone:"b"},
  carF:{kind:"car",tone:"other"},hit:{kind:"burst"},f1:{kind:"text",size:"m"},f2:{kind:"text",size:"s"},
  a1:{kind:"box",w:64,h:34,tone:"a"},a2:{kind:"box",w:64,h:34,tone:"a"},
  b1:{kind:"box",w:64,h:34,tone:"b"},b2:{kind:"box",w:64,h:34,tone:"b"},b3:{kind:"box",w:64,h:34,tone:"b"},
  s1:{kind:"box",w:64,h:44},s2:{kind:"box",w:64,h:44},s3:{kind:"box",w:64,h:44},s4:{kind:"box",w:64,h:44},s5:{kind:"box",w:64,h:44},
  head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},foot:{kind:"text",size:"s"},
  brA:{kind:"brace",w:134,tone:"a"},brB:{kind:"brace",w:204,tone:"b"},
  numA:{kind:"text",size:"l",tone:"a"},numB:{kind:"text",size:"l",tone:"b"},capA:{kind:"text",size:"s"},capB:{kind:"text",size:"s"}},
 steps:[
  {say:"You have two cars on two policies, A and B. Both policies are yours. One block is $100,000. A has 2 blocks, B has 3.",
   on:{nameA:[90,18,"Your policy A"],sumA:[90,44,"$200,000"],a1:[90,167,"$100K"],a2:[90,129,"$100K"],carA:[90,222],
       nameB:[270,18,"Your policy B"],sumB:[270,44,"$300,000"],b1:[270,167,"$100K"],b2:[270,129,"$100K"],b3:[270,91,"$100K"],carB:[270,222]}},
  {say:"You drive a friend's car and have an accident. That car is on neither of your policies. So A and B split it.",
   on:{nameA:[56,18,"Your policy A"],sumA:[56,44,"$200,000"],a1:[56,167,"$100K"],a2:[56,129,"$100K"],carA:[56,222],
       nameB:[180,18,"Your policy B"],sumB:[180,44,"$300,000"],b1:[180,167,"$100K"],b2:[180,129,"$100K"],b3:[180,91,"$100K"],carB:[180,222],
       f1:[300,146,"Friend's car"],f2:[300,168,"on neither policy"],carF:[300,222],hit:[341,206]}},
  {say:"Put all the blocks together: 2 and 3 make 5. This only finds the parts. It is not what they pay.",
   on:{head:[180,50,"2 + 3 = 5 blocks"],a1:[40,112,"$100K"],a2:[110,112,"$100K"],b1:[180,112,"$100K"],b2:[250,112,"$100K"],b3:[320,112,"$100K"],foot:[180,164,"only to find the parts, not what they pay"]}},
  {say:"A has 2 of the 5 blocks, so A's part is two fifths. B has 3 of the 5, so B's part is three fifths.",
   on:{head:[180,50,"The parts"],a1:[40,112,"$100K"],a2:[110,112,"$100K"],b1:[180,112,"$100K"],b2:[250,112,"$100K"],b3:[320,112,"$100K"],
       brA:[75,140],brB:[250,140],numA:[75,180,"2 of 5"],numB:[250,180,"3 of 5"],capA:[75,206,"policy A"],capB:[250,206,"policy B"]}},
  {say:"Together they never pay more than the highest limit. That is B's $300,000. Cut it into 5 slices of $60,000.",
   on:{head:[180,40,"$300,000"],sub:[180,66,"the highest limit: the most they pay together"],s1:[40,112,"$60K","plain"],s2:[110,112,"$60K","plain"],s3:[180,112,"$60K","plain"],s4:[250,112,"$60K","plain"],s5:[320,112,"$60K","plain"],foot:[180,164,"5 slices of $60,000"]}},
  {say:"A pays 2 slices: at most $120,000. B pays 3 slices: at most $180,000.",
   on:{head:[180,40,"$300,000"],sub:[180,66,"the highest limit: the most they pay together"],s1:[40,112,"$60K","a"],s2:[110,112,"$60K","a"],s3:[180,112,"$60K","b"],s4:[250,112,"$60K","b"],s5:[320,112,"$60K","b"],
       brA:[75,142],brB:[250,142],numA:[75,182,"$120,000"],numB:[250,182,"$180,000"],capA:[75,208,"A, at most"],capB:[250,208,"B, at most"]}},
  {say:"A smaller accident, $50,000? Same parts. 5 slices of $10,000. A pays $20,000 and B pays $30,000.",
   on:{head:[180,40,"$50,000"],sub:[180,66,"a smaller accident, same parts"],s1:[40,112,"$10K","a"],s2:[110,112,"$10K","a"],s3:[180,112,"$10K","b"],s4:[250,112,"$10K","b"],s5:[320,112,"$10K","b"],
       brA:[75,142],brB:[250,142],numA:[75,182,"$20,000"],numB:[250,182,"$30,000"],capA:[75,208,"A pays"],capB:[250,208,"B pays"]}}],
 quiz:{
  q:"Your policy A has a limit of $100,000. Your policy B has $400,000. You have a very big accident in a friend's car that is on neither policy. How much does A pay at most?",
  o:["$20,000","$80,000","$100,000","$200,000"],a:1,
  yes:"Right: at most $80,000.",no:"Not yet. Try again, or look at the steps.",
  steps:["<b>1 + 4 = 5 blocks.</b> A has 1, B has 4.","<b>A's part is 1 of 5.</b>","<b>$400,000</b> is the highest limit. Cut it into 5 slices of <b>$80,000</b>.","A pays 1 slice: at most <b>$80,000</b>. B pays 4 slices: at most $320,000."],
  height:140,
  parts:{s1:{kind:"box",w:64,h:44,tone:"a"},s2:{kind:"box",w:64,h:44,tone:"b"},s3:{kind:"box",w:64,h:44,tone:"b"},s4:{kind:"box",w:64,h:44,tone:"b"},s5:{kind:"box",w:64,h:44,tone:"b"},
   brA:{kind:"brace",w:64,tone:"a"},brB:{kind:"brace",w:274,tone:"b"},numA:{kind:"text",size:"m",tone:"a"},numB:{kind:"text",size:"l",tone:"b"},capA:{kind:"text",size:"s"},capB:{kind:"text",size:"s"}},
  on:{s1:[40,30,"$80K"],s2:[110,30,"$80K"],s3:[180,30,"$80K"],s4:[250,30,"$80K"],s5:[320,30,"$80K"],brA:[40,60],brB:[215,60],numA:[42,98,"$80,000"],numB:[215,100,"$320,000"],capA:[42,124,"A"],capB:[215,124,"B"]}},
 film:{src:"video/two-policies.mp4",poster:"video/two-policies.jpg",t:"Watch it as a short film",info:"70 seconds, with captions. AI voice."},
 note:"This example only shows how your own two policies split the bill.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 section 2.3.2, printed pages 15 and 16",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"one-policy-two-names",d:"auto",
 title:"One policy, two names: they sue each other",
 sub:"Two people named on one car policy sue each other (OAP 1, 3.3.4)",pace:1.35,
 about:"More than one named insured: both are protected against each other's claims, but they have one limit between them.",
 height:240,
 parts:{
  head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},foot:{kind:"text",size:"m"},low:{kind:"text",size:"s"},
  p1:{kind:"box",w:64,h:34},p2:{kind:"box",w:64,h:34},p3:{kind:"box",w:64,h:34},p4:{kind:"box",w:64,h:34},p5:{kind:"box",w:64,h:34},
  pA:{kind:"person",tone:"a"},pB:{kind:"person",tone:"b"},nA:{kind:"text",size:"s"},nB:{kind:"text",size:"s"},van:{kind:"car",tone:"other"},hit:{kind:"burst"},
  shA:{kind:"box",w:150,h:44,tone:"a"},shB:{kind:"box",w:150,h:44,tone:"b"},
  w1:{kind:"box",w:38,h:34,tone:"a"},w2:{kind:"box",w:38,h:34,tone:"a"},w3:{kind:"box",w:38,h:34,tone:"a"},
  w4:{kind:"box",w:38,h:34,tone:"b"},w5:{kind:"box",w:38,h:34,tone:"b"},w6:{kind:"box",w:38,h:34,tone:"b"},w7:{kind:"box",w:38,h:34,tone:"b"},w8:{kind:"box",w:38,h:34,tone:"b"},
  brA:{kind:"brace",w:120,tone:"a"},brB:{kind:"brace",w:204,tone:"b"},numA:{kind:"text",size:"l",tone:"a"},numB:{kind:"text",size:"l",tone:"b"},capA:{kind:"text",size:"s"},capB:{kind:"text",size:"s"}},
 steps:[
  {say:"Anna and Ben are in business together. Both are named on one policy for their van. The limit is $500,000. One block is $100,000, so that is 5 blocks.",
   on:{head:[180,30,"One policy: $500,000"],p1:[40,78,"$100K"],p2:[110,78,"$100K"],p3:[180,78,"$100K"],p4:[250,78,"$100K"],p5:[320,78,"$100K"],pA:[60,170],nA:[60,220,"Anna"],pB:[300,170],nB:[300,220,"Ben"],van:[180,190]}},
  {say:"They have an accident. One is driving, the other is a passenger. Both did something wrong, and both are badly hurt.",
   on:{head:[180,30,"One policy: $500,000"],p1:[40,78,"$100K"],p2:[110,78,"$100K"],p3:[180,78,"$100K"],p4:[250,78,"$100K"],p5:[320,78,"$100K"],pA:[60,170],nA:[60,220,"Anna, hurt"],pB:[300,170],nB:[300,220,"Ben, hurt"],van:[180,190],hit:[232,172],sub:[180,124,"both at fault"]}},
  {say:"They sue each other. The insurer protects both of them, as if each one had a separate policy.",
   on:{head:[180,30,"Both are protected"],sub:[180,56,"as if there were two policies"],shA:[92,104,"Protected"],shB:[268,104,"Protected"],pA:[92,170],nA:[92,220,"Ben sues Anna"],pB:[268,170],nB:[268,220,"Anna sues Ben"]}},
  {say:"The court decides. Anna wins $300,000: 3 blocks come to Anna. Ben wins $500,000: 5 blocks come to Ben.",
   on:{head:[180,30,"The court decides"],w1:[50,96,"1"],w2:[90,96,"1"],w3:[70,134,"1"],w4:[230,96,"1"],w5:[270,96,"1"],w6:[310,96,"1"],w7:[250,134,"1"],w8:[290,134,"1"],pA:[70,190],nA:[70,232,"Anna wins $300,000"],pB:[270,190],nB:[270,232,"Ben wins $500,000"]}},
  {say:"Put the blocks side by side: 3 for Anna and 5 for Ben. Together that is 8 blocks, or $800,000.",
   on:{head:[180,30,"Won in court: $800,000"],w1:[24,84,"1"],w2:[65,84,"1"],w3:[106,84,"1"],w4:[155,84,"1"],w5:[196,84,"1"],w6:[237,84,"1"],w7:[278,84,"1"],w8:[319,84,"1"],brA:[65,112],brB:[237,112],numA:[65,152,"$300,000"],numB:[237,152,"$500,000"],capA:[65,178,"Anna"],capB:[237,178,"Ben"]}},
  {say:"But there is only one limit: 5 blocks for both together. So the insurer pays at most $500,000. The other $300,000 is not paid by this policy.",
   on:{head:[180,30,"Won in court: $800,000"],w1:[24,68,"1"],w2:[65,68,"1"],w3:[106,68,"1"],w4:[155,68,"1"],w5:[196,68,"1"],w6:[237,68,"1"],w7:[278,68,"1"],w8:[319,68,"1"],sub:[180,114,"one policy pays for both together, at most:"],p1:[40,146,"$100K"],p2:[110,146,"$100K"],p3:[180,146,"$100K"],p4:[250,146,"$100K"],p5:[320,146,"$100K"],foot:[180,192,"$500,000"],low:[180,218,"$300,000 over the limit: not paid"]}},
  {say:"Two things can come on top of the $500,000: legal costs, and interest for the time after the court's decision.",
   on:{head:[180,30,"At most $500,000"],sub:[180,56,"for both together"],p1:[40,92,"$100K"],p2:[110,92,"$100K"],p3:[180,92,"$100K"],p4:[250,92,"$100K"],p5:[320,92,"$100K"],foot:[180,150,"+ legal costs"],low:[180,178,"+ interest after the court's decision"]}}],
 quiz:{
  q:"Two sisters are both named on one policy with a limit of $1,000,000. They crash and sue each other. One wins $700,000, the other wins $600,000. How much does the insurer pay at most for both together, before legal costs and interest?",
  o:["$600,000","$1,000,000","$1,300,000","$2,000,000"],a:1,
  yes:"Right: at most $1,000,000 for both together.",no:"Not yet. Try again, or look at the steps.",
  steps:["Both sisters are protected, as if each had a separate policy.","Together they won $700,000 + $600,000 = <b>$1,300,000</b>.","But there is only <b>one limit</b> for both: <b>$1,000,000</b>.","So <b>$300,000</b> is over the limit."]},
 note:"The policy page gives only the total for both. It doesn't say how they split it.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 section 3.3.4, printed page 20",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"rented-car",d:"auto",
 title:"A rented car: whose policy pays first?",
 sub:"OAP 1, section 3.3.5",
 about:"Claims after an accident in a rented car: the renter's policy pays first, then the driver's, then the owner's (the rental company).",
 height:226,
 parts:{
  head:{kind:"text",size:"l"},mem:{kind:"text",size:"m"},
  n1:{kind:"box",w:64,h:34,tone:"a"},n2:{kind:"box",w:64,h:34,tone:"b"},n3:{kind:"box",w:64,h:34,tone:"other"},
  pR:{kind:"person",tone:"a"},pD:{kind:"person",tone:"b"},car:{kind:"car",tone:"other"},hit:{kind:"burst"},
  nR:{kind:"text",size:"s"},nD:{kind:"text",size:"s"},nO:{kind:"text",size:"s"},lowO:{kind:"text",size:"s"},cR:{kind:"text",size:"s",tone:"a"},cD:{kind:"text",size:"s",tone:"b"}},
 steps:[
  {say:"A rented car has three roles. The renter rented it. The driver drives it. The owner is the rental company.",
   on:{head:[180,30,"A rented car"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"There is an accident. People who had a loss make claims against the driver, the renter and the owner.",
   on:{head:[180,30,"Others make claims"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],hit:[334,118],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"If the renter has insurance for this, the renter's policy pays first.",
   on:{head:[180,30,"Who pays first?"],n1:[70,74,"1st"],pR:[70,128],nR:[70,182,"Renter"],cR:[70,204,"if insured"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"If that is used up, and the driver has insurance, the driver's policy pays next.",
   on:{head:[180,30,"Who pays next?"],n1:[70,74,"1st"],n2:[180,74,"2nd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],cD:[180,204,"if insured"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"If that is used up too, the owner's policy pays last. That is the rental company's policy.",
   on:{head:[180,30,"Who pays last?"],n1:[70,74,"1st"],n2:[180,74,"2nd"],n3:[290,74,"3rd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"Each insurer pays no more than the limit it agreed to.",
   on:{head:[180,30,"Each up to its limit"],n1:[70,74,"1st"],n2:[180,74,"2nd"],n3:[290,74,"3rd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"Remember: renter, driver, owner. Even if you are the one driving, the renter's policy comes first.",
   on:{mem:[180,30,"Renter → Driver → Owner"],n1:[70,74,"1st"],n2:[180,74,"2nd"],n3:[290,74,"3rd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],cD:[180,204,"even if it's you"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}}],
 quiz:{
  q:"Your friend rents a car. You both have car insurance. You drive it and cause an accident in Ontario. Other people claim for their losses. Whose policy pays first?",
  o:["Yours, because you were driving","Your friend's, because your friend rented it","The rental company's, because it owns the car","All three pay equal amounts"],a:1,
  yes:"Right: the renter's policy pays first.",no:"Not yet. Try again, or look at the steps.",
  steps:["Your friend rented the car, so your friend is the <b>renter</b>: that policy pays first.","If it is used up, <b>your</b> policy pays next: you are the driver.","If that is used up too, the <b>rental company's</b> policy pays last.","Each pays no more than its own limit. Who was driving doesn't change the order."]},
 note:"This order is for liability claims against the renter, driver or owner of a rented car. Each one counts only if that person has insurance for the claim. Rent also means lease here. The policy's examples only illustrate Insurance Act s. 277; if they differ, s. 277 prevails.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 section 3.3.5, printed pages 20 and 21",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"uninsured-95-5",d:"auto",
 title:"Uninsured driver: 95% for injuries, 5% for the car",
 sub:"OAP 1, section 5.5",
 about:"When an uninsured driver causes both injuries and car damage, and the claims are more than the limit, injuries come first on 95% of the money and the car on 5%. Move the amounts and see what is paid.",
 height:220,
 parts:{
  head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},low:{kind:"text",size:"s"},car:{kind:"car",tone:"a"},hit:{kind:"burst"},pA:{kind:"person",tone:"b"},pB:{kind:"person",tone:"b"},
  carL:{kind:"text",size:"s"},injL:{kind:"text",size:"s"},
  insB:{kind:"box",w:120,h:44,tone:"a"},arrT:{kind:"text",size:"l"},drv:{kind:"person",tone:"other"},drvL:{kind:"text",size:"s"},
  tot:{kind:"box",w:300,h:40,tone:"plain"},bI:{kind:"box",w:285,h:40,tone:"a"},bC:{kind:"box",w:15,h:40,tone:"other"},
  capI:{kind:"text",size:"s",tone:"a"},capC:{kind:"text",size:"s"}},
 steps:[
  {say:"A driver with no insurance causes an accident in Ontario. You know who the driver is. Your $20,000 car is destroyed, and you and your spouse are hurt: $350,000 in injuries.",
   on:{head:[180,30,"Uninsured driver"],sub:[180,58,"you know who he is"],car:[90,112],hit:[134,96],pA:[238,106],pB:[288,106],carL:[90,162,"Your car: $20,000"],injL:[262,162,"Injuries: $350,000"]}},
  {say:"Your own Uninsured Automobile coverage pays. In the book's example, it pays no more than $200,000.",
   on:{head:[180,30,"At most $200,000"],sub:[180,58,"your own Uninsured Automobile coverage"],tot:[180,96,"$200,000"],carL:[90,162,"Your car: $20,000"],injL:[262,162,"Injuries: $350,000"]}},
  {say:"But the claims add up to $370,000, more than the $200,000. Who is paid first?",
   on:{head:[180,30,"Claims: $370,000"],tot:[180,96,"$200,000"],carL:[90,162,"Your car: $20,000"],injL:[262,162,"Injuries: $350,000"]}},
  {say:"Injuries come first on 95% of the money: $190,000.",
   on:{head:[180,30,"Injuries first: 95%"],bI:[172.5,96,"$190,000"],capI:[180,150,"95% for injuries: $190,000"]}},
  {say:"Damage to the car comes first on the other 5%: $10,000.",
   on:{head:[180,30,"The car first: 5%"],bI:[172.5,96,"$190,000"],bC:[322.5,96,""],capI:[180,150,"95% for injuries: $190,000"],capC:[180,176,"5% for the car: $10,000"]}},
  {say:"So injuries get $190,000 and the car gets $10,000. The other $170,000 is not paid: $200,000 is the most.",
   on:{head:[180,30,"Paid: $200,000"],bI:[172.5,96,"$190,000"],bC:[322.5,96,""],capI:[180,150,"95% for injuries: $190,000"],capC:[180,176,"5% for the car: $10,000"],low:[180,204,"the other $170,000: not paid"]}},
  {say:"And the uninsured driver? He is still responsible. If you sue him and win in court but can't collect, your insurer pays if you ask (within these limits). Before it pays, it may ask you to assign the court award to it, so it can collect from him itself. If it collects more than it paid you, it gives you the difference, minus its costs.",
   on:{head:[180,30,"He still owes it"],sub:[180,58,"won, can't collect: if you ask, your insurer pays"],insB:[70,100,"Your insurer"],arrT:[170,108,"→"],drv:[262,104],drvL:[262,150,"Uninsured driver"],capC:[180,180,"the court award may be assigned to it"],low:[180,204,"it collects more: the extra, less costs, to you"]},cite:"OAP 1, 5.8.2, 5.8.3"}],
 tool:{type:"priority",limit:200000,inj:350000,car:20000,injMax:400000,carMax:40000,ded:300,cap:25000},
 quiz:{
  q:"Same rule, same $200,000. An identified driver with no insurance causes $300,000 in injuries and $40,000 of damage to your car. What is the most paid for the car?",
  o:["$10,000","$24,700","$25,000","$39,700"],a:0,
  yes:"Right: $10,000, the car's 5%.",no:"Not yet. Try again, or look at the steps.",
  steps:["The claims add up to more than $200,000, so the 95% / 5% rule decides.","The car comes first on 5% of $200,000: <b>$10,000</b>.","Injuries need more than their 95% ($190,000), so nothing is left over for the car.","The $25,000 cap and the $300 deductible (5.2.3) don't change it: $10,000 is lower."]},
 note:"$200,000 is the limit in the book's example. Section 5 pays for car damage only when the uninsured driver is identified (5.2.3).",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 sections 5.2.3, 5.5 and 5.8, printed pages 30, 33, 34 and 35",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"opcf44-gap",d:"auto",manual:true,
 title:"OPCF 44R: the gap above their limit",
 sub:"OPCF 44R, sections 1.5, 1.6, 3, 4, 6 and 7",
 about:"The other driver is at fault but has too little insurance. OPCF 44R pays for injury or death above their limit, up to your own 44R limit. Move the amounts and see what it pays.",
 asks:{d:["auto"],re:/\b44R\b/},
 height:216,
 parts:{
  head:{kind:"text",size:"l"},sum:{kind:"text",size:"m"},low:{kind:"text",size:"s"},
  dmg:{kind:"box",w:270,h:36,tone:"plain"},lim:{kind:"box",w:300,h:36,tone:"plain"},
  their:{kind:"box",w:60,h:36,tone:"other"},same:{kind:"box",w:300,h:36,tone:"other"},miss:{kind:"box",w:210,h:36,tone:"b"},pay:{kind:"box",w:210,h:36,tone:"a"},gap:{kind:"box",w:240,h:36,tone:"a"},
  theirL:{kind:"text",size:"s"},
  you:{kind:"person",tone:"a"},sp:{kind:"person",tone:"a"},rel:{kind:"person",tone:"a"},youL:{kind:"text",size:"s"},spL:{kind:"text",size:"s"},relL:{kind:"text",size:"s"}},
 steps:[
  {say:"Another driver causes the accident and you are badly hurt. The law says that driver owes you $900,000.",
   on:{head:[180,30,"You are owed $900,000"],dmg:[165,84,"your damages: $900,000"]},cite:"OPCF 44R, s. 3"},
  {say:"That driver's policy has a limit of $200,000, so their insurer pays $200,000. You are still missing $700,000.",
   on:{head:[180,30,"Their limit: $200,000"],dmg:[165,84,"your damages: $900,000"],their:[60,134,""],miss:[195,134,"$700,000 missing"],theirL:[60,172,"theirs: $200,000"]},cite:"OPCF 44R, s. 1.5 (a)"},
  {say:"Your policy has OPCF 44R with a limit of $1,000,000. The most it can pay is your 44R limit minus their limit: $1,000,000 − $200,000 = $800,000.",
   on:{head:[180,30,"44R fills the gap"],lim:[180,84,"your 44R limit: $1,000,000"],their:[60,134,""],gap:[210,134,"44R: at most $800,000"],theirL:[60,172,"theirs: $200,000"],sum:[180,200,"$1,000,000 − $200,000 = $800,000"]},cite:"OPCF 44R, s. 4"},
  {say:"You are missing $700,000, and that is under $800,000. So 44R can pay all of it, minus money you get from other sources, such as accident benefits.",
   on:{head:[180,30,"44R pays the $700,000"],dmg:[165,84,"your damages: $900,000"],their:[60,134,""],pay:[195,134,"44R: $700,000"],theirL:[60,172,"theirs: $200,000"],low:[180,200,"minus other money, such as accident benefits"]},cite:"OPCF 44R, s. 6, 7"},
  {say:"What if their limit is $1,000,000 too? $1,000,000 − $1,000,000 = $0. There is no gap, so 44R pays nothing, even when your damages are higher.",
   on:{head:[180,30,"Same limits: $0"],lim:[180,84,"your 44R limit: $1,000,000"],same:[180,134,"their limit: $1,000,000"],sum:[180,184,"$1,000,000 − $1,000,000 = $0"]},cite:"OPCF 44R, s. 1.5 (a), 4"},
  {say:"The driver has no insurance, or is never found? Section 5 pays first, up to the minimum limit. 44R can add more on top, up to your 44R limit.",
   on:{head:[180,30,"No insurance, or never found"],lim:[180,84,"your 44R limit"],their:[60,134,""],gap:[210,134,"44R can add more"],theirL:[60,172,"Section 5 first"],low:[180,200,"never found: your word alone is not enough proof"]},cite:"OPCF 44R, s. 1.5 (b), (C), 7 (e); OAP 1, 5.7.1"},
  {say:"44R covers you, your spouse and your dependent relatives, in your car, in most other cars, or on foot. It pays for injury or death only. It never fixes a car.",
   on:{head:[180,30,"Your family, not your car"],you:[70,96],sp:[180,96],rel:[290,96],youL:[70,142,"you"],spL:[180,142,"your spouse"],relL:[290,142,"dependent relatives"],low:[180,186,"injury or death only"]},cite:"OPCF 44R, s. 1.6, 3"}],
 tool:{type:"gap44",limit:1000000,their:200000,dmg:900000},
 quiz:{
  q:"Your 44R limit is $2,000,000. The at-fault driver's limit is $500,000. Your damages are $1,200,000 and nothing else is paid. How much does 44R pay?",
  o:["$700,000","$1,200,000","$1,500,000","$2,000,000"],a:0,
  yes:"Right: $700,000, the part their insurer doesn't pay.",no:"Not yet. Try again, or look at the steps.",
  steps:["The most 44R can pay: $2,000,000 − $500,000 = $1,500,000.","What you are missing: $1,200,000 − $500,000 = <b>$700,000</b>.","$700,000 is under $1,500,000, so 44R pays the $700,000."]},
 note:"Our own numbers, the form's rule. If the Certificate shows no amount for 44R, your 44R limit is your liability limit (s. 1.7).",
 source:{t:"OPCF 44R, Family Protection Coverage (FSRA form AF-097E, 2026)",u:"https://www.fsrao.ca/media/28621/download"}},
{id:"what-is-auto",d:"auto",manual:true,
 title:"What counts as an automobile?",
 sub:"Insurance Act, section 224 (1); OAP 1, sections 1.3 and 2.2.5",
 about:"Motorcycle, snowmobile, trailer, e-bike, golf cart: which ones need auto insurance, which follow the car, and which need a look at the home or farm policy.",
 asks:{d:["auto"],re:/\bmoped|\be-bike|\bsnowmobile|\bATV\b/i},
 height:216,
 parts:{
  head:{kind:"text",size:"l"},low:{kind:"text",size:"s"},low2:{kind:"text",size:"s"},
  q1:{kind:"box",w:316,h:40,tone:"a"},q2:{kind:"box",w:316,h:40,tone:"b"},
  v1:{kind:"box",w:104,h:40,tone:"a"},v2:{kind:"box",w:104,h:40,tone:"a"},v3:{kind:"box",w:104,h:40,tone:"a"},
  w1:{kind:"box",w:154,h:40,tone:"a"},w2:{kind:"box",w:154,h:40,tone:"other"},
  car:{kind:"car",tone:"a",lamp:1},tr:{kind:"box",w:84,h:34,tone:"b"},bar:{kind:"box",w:26,h:4,tone:"plain"},carL:{kind:"text",size:"s"},trL:{kind:"text",size:"s"},
  b1:{kind:"box",w:108,h:34,tone:"a"},b2:{kind:"box",w:108,h:34,tone:"b"},b3:{kind:"box",w:108,h:34,tone:"other"},
  a1:{kind:"text",size:"s"},a2:{kind:"text",size:"s"},a3:{kind:"text",size:"s"},a4:{kind:"text",size:"s"},a5:{kind:"text",size:"s"},c1:{kind:"text",size:"s"},d1:{kind:"text",size:"s"},d2:{kind:"text",size:"s"},d3:{kind:"text",size:"s"}},
 steps:[
  {say:"Is it an automobile for insurance? Ask two questions. Does a law say it needs auto insurance? And where is it used: on a road or trail, or only on the owner's land?",
   on:{head:[180,30,"Ask two questions"],q1:[180,92,"Does a law say: insure it as an auto?"],q2:[180,150,"Road or trail, or the owner's land?"]},cite:"Insurance Act, s. 224 (1)"},
  {say:"Motorcycle, moped, motorhome: on a road, each needs auto insurance. The law counts all three as motor vehicles.",
   on:{head:[180,30,"On a road: auto insurance"],v1:[62,100,"Motorcycle"],v2:[180,100,"Moped"],v3:[298,100,"Motorhome"],low:[180,156,"all three are motor vehicles"]},cite:"Compulsory Automobile Insurance Act, s. 1, 2 (1); Highway Traffic Act, s. 1 (1)"},
  {say:"Snowmobile or ATV: auto insurance on trails and roads. Not needed on land the owner of the machine occupies.",
   on:{head:[180,30,"Snowmobile, ATV: where?"],w1:[96,100,"Trail or road: yes"],w2:[264,100,"Owner's land: no"],low:[180,156,"OAP 1 counts a snowmobile as an automobile"]},cite:"Motorized Snow Vehicles Act, s. 12 (1), (5); Off-Road Vehicles Act, s. 15 (1), (9); OAP 1, 1.3"},
  {say:"A trailer used with your car follows the car: it has Liability, Accident Benefits and Uninsured Automobile. Damage to the trailer itself has its own rules.",
   on:{head:[180,30,"A trailer follows the car"],tr:[98,104,"trailer"],bar:[153,112],car:[206,112],low:[180,160,"Liability, Accident Benefits, Uninsured"],low2:[180,186,"damage to the trailer: own rules"]},cite:"OAP 1, 2.2.5"},
  {say:"An e-bike that meets the e-bike rules is not a motor vehicle, so it needs no auto insurance. Take the pedals off and it is one: licence, insurance and registration.",
   on:{head:[180,30,"E-bike: look at the pedals"],w2:[96,100,"Pedals work: no"],w1:[264,100,"Pedals off: yes"],low:[180,156,"pedals off: licence, insurance, registration"]},cite:"Highway Traffic Act, s. 1 (1); Ontario's e-bike page"},
  {say:"Golf cart: the off-road law leaves it out. Farm tractor: the Highway Traffic Act doesn't count it as a motor vehicle. For both, read the home or farm policy.",
   on:{head:[180,30,"Golf cart, farm tractor"],w1:[96,100,"Golf cart",'other'],w2:[264,100,"Farm tractor"],low:[180,156,"read the home or farm policy"],low2:[180,182,"home policy: often on a golf course only"]},cite:"Reg. 863, s. 2 (1); Highway Traffic Act, s. 1 (1)"},
  {say:"So there are three boxes: insured as an auto, follows the car, or read the home or farm policy.",
   on:{head:[180,30,"Three boxes"],b1:[62,72,"Auto policy"],b2:[180,72,"With the car"],b3:[298,72,"Home, farm"],
    a1:[62,108,"motorcycle"],a2:[62,130,"moped"],a3:[62,152,"motorhome"],a4:[62,174,"snowmobile"],a5:[62,196,"ATV"],c1:[180,108,"trailer"],d1:[298,108,"e-bike"],d2:[298,130,"golf cart"],d3:[298,152,"farm tractor"]},cite:"Insurance Act, s. 224 (1); OAP 1, 1.3, 2.2.5"}],
 note:"Kick e-scooters: each city decides if they are allowed and if they need insurance. The e-bike rules change on May 1, 2027.",
 source:{t:"FSRA: insurance for motorcycles, snowmobiles and other motorized vehicles",u:"https://www.fsrao.ca/consumers/auto-insurance/purchasing-your-policy/insurance-motorcycles-snowmobiles-and-other-motorized-vehicles"}},
{id:"named-dies",d:"auto",manual:true,
 title:"The named insured dies: who is covered now?",
 sub:"Insurance Act, sections 148 and 239 (4); OAP 1, section 1.4",
 about:"The person named on the policy dies. Who is covered by the car policy and the home policy after that, and what the family or the estate should tell the insurer.",
 asks:{d:["auto","hab"],re:/\b(named insured|homeowner)\b[^.?]*\b(dies|died)\b/i},
 height:216,
 parts:{
  head:{kind:"text",size:"l"},line:{kind:"box",w:320,h:4,tone:"plain"},dot:{kind:"box",w:14,h:14,tone:"other"},pro:{kind:"box",w:6,h:20,tone:"plain"},dotL:{kind:"text",size:"s"},proL:{kind:"text",size:"s"},
  car:{kind:"car",tone:"a"},house:{kind:"box",w:76,h:32,tone:"b"},
  spo:{kind:"box",w:236,h:28,tone:"a"},cus:{kind:"box",w:128,h:28,tone:"a"},rep:{kind:"box",w:100,h:28,tone:"a"},
  fam:{kind:"box",w:236,h:28,tone:"b"},hrep:{kind:"box",w:236,h:28,tone:"b"},emp:{kind:"box",w:236,h:28,tone:"other"},
  low:{kind:"text",size:"s"},t1:{kind:"box",w:300,h:32,tone:"plain"},t2:{kind:"box",w:300,h:32,tone:"a"},t3:{kind:"box",w:300,h:32,tone:"b"}},
 steps:[
  {say:"The person named on the policy dies. Neither the car policy nor the home policy just stops that day: the law says who is covered next.",
   on:{head:[180,30,"The named insured dies"],line:[180,66],dot:[104,66],dotL:[104,94,"death"],car:[52,136],house:[52,184,"House"],low:[220,160,"who is covered now?"]},cite:"Insurance Act, s. 239 (4), 148 (condition 3)"},
  {say:"Car: the spouse of the person who died is treated as the insured.",
   on:{head:[180,30,"Car: the spouse"],line:[180,66],dot:[104,66],dotL:[104,94,"death"],car:[52,136],spo:[222,130,"now the insured"]},cite:"Insurance Act, s. 239 (4), para. 1"},
  {say:"Car: anyone properly looking after it for now is treated as the insured too, for that car, until the court confirms who handles the estate. That step is called probate, or administration.",
   on:{head:[180,30,"Car: whoever looks after it"],line:[180,66],dot:[104,66],dotL:[104,94,"death"],pro:[236,66],proL:[236,94,"probate"],car:[52,136],cus:[170,130,"looks after it"]},cite:"Insurance Act, s. 239 (4), para. 2 (i)"},
  {say:"Car: the person who handles the estate is also treated as the insured for that car. The law calls them the personal representative.",
   on:{head:[180,30,"Car: the estate's person"],line:[180,66],dot:[104,66],dotL:[104,94,"death"],car:[52,136],spo:[222,130,"personal representative"]},cite:"Insurance Act, s. 239 (4), para. 2 (ii)"},
  {say:"House: the insurer still answers for loss or damage after the house passes on by death. In a typical policy, family who lived there and stay are still insured for liability.",
   on:{head:[180,30,"House: family who stay"],line:[180,66],dot:[104,66],dotL:[104,94,"death"],house:[52,130,"House"],fam:[222,130,"family still living there"]},cite:"Insurance Act, s. 148 (condition 3); a typical home policy"},
  {say:"House: in a typical policy, the person who handles the estate is insured only for liability from the house and land, while they look after it.",
   on:{head:[180,30,"House: the estate's person"],line:[180,66],dot:[104,66],dotL:[104,94,"death"],house:[52,130,"House"],hrep:[222,130,"liability from the house only"]},cite:"A typical home policy (wordings differ)"},
  {say:"The trap: everyone has moved out for good. In a typical policy the house is now vacant, even with the furniture still in it, and most cover can stop. Call the insurer.",
   on:{head:[180,30,"House empty? Call!"],line:[180,66],dot:[104,66],dotL:[104,94,"death"],house:[52,130,"House",'other'],emp:[222,130,"vacant, even with furniture"],low:[180,186,"most cover can stop: call the insurer"]},cite:"A typical home policy (wordings differ)"},
  {say:"The car passing on by death is not a sale you must report. A new driver or a new use is. The estate trustee contacts the insurer to cancel or transfer the policies.",
   on:{head:[180,30,"What to tell the insurer"],t1:[180,78,"passes on by death: not a sale"],t2:[180,124,"new driver or new use: tell them"],t3:[180,170,"estate trustee: cancel or transfer"]},cite:"OAP 1, 1.4.1, 1.4.2; Ontario's guide for seniors"}],
 note:"The two car rules after the spouse are for the car on the policy, a new car bought before the death, and a temporary substitute.",
 source:{t:"Insurance Act (Ontario), sections 148 and 239 (4)",u:"https://www.ontario.ca/laws/statute/90i08"}},
{id:"who-pays-what",d:"auto",
 title:"Who pays what after an accident?",
 sub:"OAP 1, sections 3 to 7",
 about:"Choose how much of an accident was your fault and see which coverage pays: liability, accident benefits, DCPD, collision and uninsured automobile.",
 tool:{type:"fault"},
 quiz:{
  q:"You are 25% at fault in an accident in Ontario. The other car is insured, and you didn't elect out of DCPD. Your car has $8,000 of damage. How much does DCPD pay, before the deductible?",
  o:["$0","$2,000","$6,000","$8,000"],a:2,
  yes:"Right: $6,000, the 75% you didn't cause.",no:"Not yet. Try again, or look at the steps.",
  steps:["You were 25% at fault, so 75% was not your fault.","DCPD pays for the part you didn't cause: $8,000 × 75 ÷ 100 = <b>$6,000</b> (6.4.1).","Your own 25% ($2,000) is for Collision, if you bought it (7.1.1).","A deductible may come off each one (6.4.2, 7.3)."]},
 note:"This shows which coverage answers, not amounts. Fault comes from the Fault Determination Rules (6.4.1).",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 sections 1, 3.3, 4, 5.2, 6, 7.1 and 7.3",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"dcpd-collision-50",d:"auto",manual:true,
 title:"50% at fault: DCPD and Collision split the bill",
 ex:{say:"50% at fault",nums:[/\b50% at fault/i,/\$8,000/],short:"DCPD and Collision split the bill"},   // under a question with other numbers the link says it is an example
 sub:"OAP 1, sections 6.4.1, 6.4.2 and 7.3",
 about:"The easy case: Mia is 50% at fault and her car has $8,000 of damage. DCPD pays the half she didn't cause, Collision pays her half, and half of each deductible comes off: $3,850 + $3,750 = $7,600.",
 asks:{d:["auto"],re:[/\b(DC-?PD|Direct Compensation)\b/i,/\bcollision (or upset )?(coverage|deductible)|\bcollision\b[^?.]*\bdeductible\b/i,/\b\d+% (at fault|responsible)\b/i]},
 height:230,
 parts:{
  head:{kind:"text",size:"l"},sub:{kind:"text",size:"s"},low:{kind:"text",size:"s"},car:{kind:"car",tone:"a"},hit:{kind:"burst"},carL:{kind:"text",size:"m"},dedL:{kind:"text",size:"s"},
  dc:{kind:"box",w:148,h:44,tone:"a"},co:{kind:"box",w:148,h:44,tone:"other"},
  dcL:{kind:"text",size:"s",tone:"a"},coL:{kind:"text",size:"s"},
  dcD:{kind:"text",size:"s"},coD:{kind:"text",size:"s"},sum:{kind:"text",size:"m"}},
 steps:[
  {say:"Mia is in a collision in Ontario with another insured car. She is 50% at fault. Her car has $8,000 of damage. Her deductibles: DCPD $300, Collision $500.",
   on:{head:[180,30,"50% at fault"],sub:[180,58,"in Ontario · other car insured"],car:[150,112],hit:[198,96],carL:[180,165,"Damage: $8,000"],dedL:[180,196,"Deductibles: DCPD $300 · Collision $500"]}},
  {say:"50% means one half. The other driver caused half of the $8,000, and Mia caused half: $4,000 each. DCPD pays the other driver's half. Collision pays Mia's half.",
   on:{head:[180,30,"Split by fault"],dc:[105,100,"$4,000"],co:[255,100,"$4,000"],dcL:[105,144,"DCPD: not her fault"],coL:[255,144,"Collision: her fault"]}},
  {say:"DCPD has a $300 deductible. DCPD pays half of the damage, so half of its deductible comes off: $150. DCPD pays $4,000 minus $150. That is $3,850.",
   on:{head:[180,30,"DCPD: 50% of $300"],dc:[105,100,"$3,850"],co:[255,100,"$4,000"],dcL:[105,144,"DCPD: not her fault"],coL:[255,144,"Collision: her fault"],dcD:[105,172,"− $150 (50% of $300)"]}},
  {say:"Collision has a $500 deductible. Collision pays half of the damage too, so half of its deductible comes off: $250. Collision pays $4,000 minus $250. That is $3,750.",
   on:{head:[180,30,"Collision: 50% of $500"],dc:[105,100,"$3,850"],co:[255,100,"$3,750"],dcL:[105,144,"DCPD: not her fault"],coL:[255,144,"Collision: her fault"],dcD:[105,172,"− $150 (50% of $300)"],coD:[255,172,"− $250 (50% of $500)"]}},
  {say:"Together Mia gets $3,850 plus $3,750. That is $7,600. The $150 and the $250 are left to her: $400. Check: $7,600 plus $400 is the whole $8,000.",
   on:{head:[180,30,"Paid: $7,600"],dc:[105,100,"$3,850"],co:[255,100,"$3,750"],dcL:[105,144,"DCPD"],coL:[255,144,"Collision"],dcD:[105,172,"− $150"],coD:[255,172,"− $250"],sum:[180,208,"Mia pays $400"]}},
  {say:"The trap: taking off the whole $300 and the whole $500 gives $7,200. That is wrong: only half of each comes off. At 50% both halves are equal. At 25% they are not: Collision uses 25%, and DCPD uses 75%.",
   on:{head:[180,30,"Not $7,200"],dc:[105,100,"$3,850"],co:[255,100,"$3,750"],dcL:[105,144,"DCPD"],coL:[255,144,"Collision"],sum:[180,190,"$8,000 − $300 − $500 = $7,200 ✗"],low:[180,216,"only half of each deductible comes off"]}}],
 quiz:{
  q:"The policy's own example: you are 25% at fault and your car has $5,000 of damage. Your DCPD deductible is $300 and your Collision deductible is $500. How much do DCPD and Collision pay together?",
  o:["$4,200","$4,550","$4,650","$4,800"],a:2,
  why:{0:"Not $4,200: that takes off the whole $300 and the whole $500. Only a part of each comes off.",
   1:"Not $4,550: that swaps them. It takes 75% of the $500 off Collision and 25% of the $300 off DCPD. Collision pays 1 block, so 1 coin of its $500 comes off ($125). DCPD pays 3 blocks, so 3 coins of its $300 come off ($225).",
   3:"Not $4,800: that takes 25% of both deductibles. DCPD pays 75% of the damage, so 75% of its $300 comes off: $225, not $75."},
  yes:"Right: $4,650.",no:"Not yet. Try again, or look at the steps.",
  steps:["Cut the $5,000 into 4 equal blocks: $5,000 ÷ 4 = $1,250 each.",
   "You caused 25%: that is 1 block. The other driver caused 75%: that is 3 blocks.",
   "Collision pays the 1 block you caused: $1,250.",
   "DCPD pays the 3 blocks the other driver caused: 3 × $1,250 = $3,750.",
   "Now the deductibles. Cut each one into 4 coins. The rule: for every block a coverage pays, one coin of its own deductible comes off.",
   "Collision's deductible is $500: 4 coins of $125. Collision pays 1 block, so 1 coin comes off: $125.",
   "Collision pays $1,250 − $125 = <b>$1,125</b> (7.3).",
   "DCPD's deductible is $300: 4 coins of $75. DCPD pays 3 blocks, so 3 coins come off: 3 × $75 = $225.",
   "DCPD pays $3,750 − $225 = <b>$3,525</b> (6.4.2).",
   "Together: $1,125 + $3,525 = <b>$4,650</b>.",
   "Why not $4,800? That takes only 1 coin from DCPD: $3,750 − $75. DCPD pays 3 blocks, so 3 coins come off: $3,750 − $225.",
   "Check: $4,650 + the coins that came off ($125 + $225) = $5,000."],
  recipe:{f:25,bill:5000,dc:300,co:500}},
 noteShort:"Mia has not elected out of DCPD, and she bought Collision. The $8,000 example is our practice question (Gaps mock); the $5,000 one is the policy's own Example #4 in 7.3.",
 note:"Mia has not elected out of DCPD, and she bought Collision. The most each pays is the car's actual cash value, less its part of the deductible (6.2, 7.7); here the $8,000 repair is less than that. The $8,000 example is our practice question (Gaps mock); the $5,000 one is the policy's own Example #4 in 7.3.",
 source:{t:"OAP 1, Ontario Automobile Policy (FSRA, PDF), OAP 1-EN.5 (07-2026), sections 6.4.1, 6.4.2 and 7.3",
  u:"https://www.fsrao.ca/media/14931/download"}},
{id:"fault-moves",d:"auto",manual:true,
 title:"Fault rules as the cars move: rear-end, backing, lane change",
 sub:"Fault Determination Rules (Reg. 668), sections 6 (2), 19 (a) and 10 (4)",
 about:"Three common crashes, one step at a time: who was where, how the cars moved, and the rule that sets the fault.",
 asks:{d:["auto"],re:/\brear-?end|\bfrom (behind|the rear)\b|\bbacking\b|\bbacks? (up|out)\b|\breversing\b|\bchang(e|es|ing) lanes?\b|\blane change\b/i},
 height:240,
 parts:{
  road:{kind:"road",w:360,h:96,lanes:2},drv:{kind:"box",w:44,h:70,tone:"plain"},
  head:{kind:"text",size:"l"},A:{kind:"car",tone:"a",lamp:1},B:{kind:"car",tone:"b",lamp:1},hit:{kind:"burst"},
  aL:{kind:"text",size:"m",tone:"a"},bL:{kind:"text",size:"m",tone:"b"},go:{kind:"text",size:"s"}},
 steps:[
  {say:"Rear-end. A and B drive the same way, in the same lane. B is behind A.",
   on:{head:[180,28,"Rear-end"],road:[180,122],A:[240,152],B:[90,152],aL:[240,112,"A"],bL:[90,112,"B"],go:[180,190,"both going →"]},cite:"Fault Determination Rules, section 6 (2)"},
  {say:"A stops. B doesn't stop in time and hits A from behind.",
   on:{head:[180,28,"Rear-end"],road:[180,122],A:[250,152],B:[174,152],hit:[212,138],aL:[250,112,"A"],bL:[174,112,"B"],go:[180,190,"A stopped, B hits it"]},cite:"Fault Determination Rules, section 6 (2)"},
  {say:"The rule: the car behind is 100% at fault. A is not at fault, whether A was stopped or moving forward. Fault Determination Rules, section 6 (2).",
   on:{head:[180,28,"B 100% · A 0%"],road:[180,122],A:[250,152],B:[174,152],hit:[212,138],aL:[250,112,"A 0%"],bL:[174,112,"B 100%"],go:[180,200,"A 0%, stopped or moving"]}},
  {say:"Backing. A backs out of a driveway into the road. B is driving along the road.",
   on:{head:[180,28,"Backing up"],road:[180,122],drv:[262,205,""],A:[262,212,null,null,90],B:[60,152],aL:[300,205,"A"],bL:[60,112,"B"],go:[120,200,"A backs up ↑"]},cite:"Fault Determination Rules, section 19 (a)"},
  {say:"A backs into B's lane, and they collide.",
   on:{head:[180,28,"Backing up"],road:[180,122],drv:[262,205,""],A:[262,158,null,null,90],B:[198,152],hit:[238,140],aL:[300,170,"A"],bL:[198,112,"B"],go:[120,200,"A backs up ↑"]},cite:"Fault Determination Rules, section 19 (a)"},
  {say:"The rule: the car that is backing up is 100% at fault. B is not at fault. Fault Determination Rules, section 19 (a).",
   on:{head:[180,28,"A 100% · B 0%"],road:[180,122],drv:[262,205,""],A:[262,158,null,null,90],B:[198,152],hit:[238,140],aL:[308,170,"A 100%"],bL:[198,112,"B 0%"]}},
  {say:"Lane change. A and B drive the same way, in lanes side by side.",
   on:{head:[180,28,"Lane change"],road:[180,122],A:[230,104],B:[110,152],aL:[230,66,"A"],bL:[110,192,"B"],go:[290,192,"both going →"]},cite:"Fault Determination Rules, section 10 (4)"},
  {say:"B changes lanes into A's lane, and they collide.",
   on:{head:[180,28,"Lane change"],road:[180,122],A:[262,104],B:[190,124,null,null,-14],hit:[226,114],aL:[262,66,"A"],bL:[190,178,"B"],go:[290,192,"B moves over"]},cite:"Fault Determination Rules, section 10 (4)"},
  {say:"The rule: the car changing lanes is 100% at fault. A is not at fault. Fault Determination Rules, section 10 (4).",
   on:{head:[180,28,"B 100% · A 0%"],road:[180,122],A:[262,104],B:[190,124,null,null,-14],hit:[226,114],aL:[262,66,"A 0%"],bL:[190,178,"B 100%"]}}],
 quiz:{
  q:"Car A slows and turns left into a driveway. Car B, behind it in the same lane, hits A from the rear. What is each driver's % of fault?",
  o:["A 100%, B 0%","A 0%, B 100%","A 50%, B 50%","A 75%, B 25%"],a:1,
  yes:"Right: the car behind is 100% at fault.",no:"Not yet. Try again, or look at the steps.",
  steps:["Same lane, same direction, and B hits A from behind: a rear-end.","A was turning into a driveway. The rule covers that too: A is not at fault (s. 6 (3)).","So <b>B 100%, A 0%</b>."]},
 noteShort:"These rules are for two cars. The Laws page shows every rule as a small crash.",
 note:"These rules are for two cars. If two rules apply and one makes the insured 100% at fault and the other 0%, the insured is 50% at fault (s. 4 (2)). Weather and road conditions don't change these rules. The Laws page shows every rule as a small crash.",
 source:{t:"Fault Determination Rules, R.R.O. 1990, Reg. 668 (e-Laws, current to Nov 27, 2026), sections 6, 10 and 19",
  u:"https://www.ontario.ca/laws/regulation/900668"}},
{id:"theft-two-payments",d:"auto",manual:true,
 title:"The car is stolen: two separate payments",
 sub:"OAP 1, sections 7.4.4 and 7.7",
 about:"The $900 is only for getting around: a rental car, taxis or public transit. The stolen car is a separate payment: at most its actual cash value when stolen, minus the deductible.",
 asks:{d:["auto"],re:[/\b(stolen|theft)\b/i,/\brent|\btaxi|not recovered|\$900|actual cash value/i],not:/household|employee|belongings|fraud/i},
 height:220,
 parts:{
  head:{kind:"text",size:"l"},car:{kind:"car",tone:"a",lamp:1},rent:{kind:"car",tone:"other",lamp:1},
  val:{kind:"box",w:300,h:40,tone:"plain"},pay:{kind:"box",w:285,h:40,tone:"a"},ded:{kind:"box",w:15,h:40,tone:"b"},
  payL:{kind:"text",size:"s",tone:"a"},dedL:{kind:"text",size:"s",tone:"b"},
  wait:{kind:"box",w:130,h:40,tone:"plain"},run:{kind:"box",w:190,h:40,tone:"other"},waitL:{kind:"text",size:"s"},runL:{kind:"text",size:"s"},
  one:{kind:"box",w:155,h:40,tone:"a"},two:{kind:"box",w:155,h:40,tone:"other"},
  carL:{kind:"text",size:"s"},rentL:{kind:"text",size:"s"},line1:{kind:"text",size:"s"},line2:{kind:"text",size:"s"}},
 steps:[
  {say:"Your client's described car is stolen. Two payments can follow if the client has All Perils, Comprehensive or Specified Perils. Collision alone pays neither. OAP 1, 7.1.2 and 7.4.4.",
   on:{head:[180,28,"The car is stolen"],car:[180,100],line1:[180,150,"needs All Perils, Comprehensive"],line2:[180,172,"or Specified Perils"]}},
  {say:"Payment 1 is for the car: at most its actual cash value when it was stolen, minus the deductible. The policy's example: worth $10,000, Comprehensive deductible $500, so at most $9,500. The $16,000 it cost new doesn't count. OAP 1, 7.7.",
   on:{head:[180,28,"1. The car: up to $9,500"],val:[180,84,"worth $10,000 when stolen"],pay:[172.5,140,"$9,500"],ded:[322.5,140,""],dedL:[284,178,"$500 deductible"],line1:[180,204,"not the $16,000 it cost new"]}},
  {say:"Payment 2 is for getting around: reasonable costs of renting a similar car, or of taxis or public transit if the client doesn't rent. At most $900 in total. OAP 1, 7.4.4.",
   on:{head:[180,28,"2. Getting around: up to $900"],rent:[95,100],rentL:[95,140,"a similar rental car"],carL:[262,100,"or taxis, transit"],line1:[180,186,"$900 in total, not per week"]}},
  {say:"Payment 2 starts 72 hours after the theft is reported to the insurer or the police. It goes on until the car is repaired or replaced, or sooner if money is offered to settle, even if the policy expires after the theft. OAP 1, 7.4.4.",
   on:{head:[180,28,"When payment 2 runs"],wait:[85,100,"72 hours: $0"],run:[250,100,"paid, up to $900"],waitL:[85,66,"theft reported"],runL:[250,66,"starts after 72 hours"],line1:[180,156,"ends: car repaired or replaced,"],line2:[180,178,"or money offered to settle"]}},
  {say:"So $900 is never the limit for the car. In the policy's example, the most is $9,500 for the car, plus up to $900 for getting around. OAP 1, 7.4.4 and 7.7.",
   on:{head:[180,28,"Two payments, two limits"],car:[95,96],rent:[265,96],one:[95,146,"up to $9,500"],two:[265,146,"up to $900"],carL:[95,190,"the car"],rentL:[265,190,"getting around"]}}],
 quiz:{
  q:"Your client's car is worth $30,000 when it is stolen. The client has Comprehensive with a $1,000 deductible, and rents a similar car. What is the most the policy pays?",
  o:["$29,000 for the car, plus up to $900 for the rental","$900 for everything","$30,000 for the car and nothing for a rental","$30,900 for the car and the rental together"],a:0,
  yes:"Right: two payments, each with its own limit.",no:"Not yet. Try again, or look at the steps.",
  why:{1:"Not $900 for everything: that limit is only for getting around. The car is a separate payment (7.7).",
    2:"Not $30,000: the $1,000 deductible comes off. And a rental is paid too, up to $900 (7.4.4).",
    3:"Not $30,900: that forgets the $1,000 deductible. The car is at most $29,000, plus up to $900 for the rental."},
  steps:["The car: at most its actual cash value when stolen, minus the deductible: $30,000 − $1,000 = <b>$29,000</b> (7.7).","The rental: reasonable costs, from 72 hours after the theft is reported, at most <b>$900</b> (7.4.4).","They are two payments. The $900 doesn't limit the car."]},
 noteShort:"The insurer may replace the car instead of paying for it (7.6).",
 note:"The insurer may replace the car instead of paying for it (7.6). Some thefts are excluded, such as theft by someone in the client's household unless the option is All Perils (7.2.3).",
 source:{t:"OAP 1, Ontario Automobile Policy (FSRA, PDF), OAP 1-EN.5 (07-2026), sections 7.1.2, 7.2.3, 7.4.4, 7.6 and 7.7",
  u:"https://www.fsrao.ca/media/14931/download"}},
{id:"non-earner-18",d:"auto",manual:true,
 title:"Non-earner benefit: the 4-week wait and age 18",
 ex:{say:"a student aged 17",nums:[/\b17\b/],short:"non-earner benefit, the 4-week wait and age 18"},
 sub:"SABS, section 12 (3)",
 about:"A student is 17 at the accident and turns 18 ten months later. Two waits apply, and the later one decides when the non-earner benefit can start.",
 asks:{d:["auto"],re:/\bnon-earner\b/i},
 height:220,
 parts:{
  head:{kind:"text",size:"l"},line:{kind:"box",w:300,h:6,tone:"plain"},
  t0:{kind:"box",w:3,h:36,tone:"plain"},t18:{kind:"box",w:3,h:36,tone:"plain"},t104:{kind:"box",w:3,h:36,tone:"plain"},
  l0:{kind:"text",size:"s"},l18:{kind:"text",size:"s"},l104:{kind:"text",size:"s"},
  wait:{kind:"box",w:12,h:30,tone:"other"},age:{kind:"box",w:126,h:30,tone:"other"},pay:{kind:"box",w:174,h:30,tone:"a"},pay22:{kind:"box",w:288,h:30,tone:"a"},
  wL:{kind:"text",size:"s"},aL:{kind:"text",size:"s"},pL:{kind:"text",size:"s",tone:"a"},who:{kind:"person",tone:"b"}},
 steps:[
  {say:"A full-time student is 17 when the accident happens. From that day she can't carry on a normal life. Her policy has the optional non-earner benefit.",
   on:{head:[180,28,"17 at the accident"],who:[60,80],aL:[200,80,"full-time student"],line:[180,120],t0:[30,120],l0:[40,160,"Accident"],wL:[180,190,"her policy: optional non-earner benefit"]}},
  {say:"First wait: nothing is paid for the first 4 weeks after the complete inability starts. SABS section 12 (3) (a).",
   on:{head:[180,28,"Wait 1: 4 weeks"],line:[180,120],t0:[30,120],l0:[40,160,"Accident"],wait:[36,120],wL:[120,190,"first 4 weeks: not paid"]}},
  {say:"Second wait: nothing is paid before she is 18. Section 12 (3) (b). She turns 18 ten months after the accident.",
   on:{head:[180,28,"Wait 2: age 18"],line:[180,120],t0:[30,120],l0:[40,160,"Accident"],age:[93,120],t18:[156,120],l18:[156,160,"18th birthday"],aL:[180,190,"before 18: not paid (10 months)"]},cite:"SABS, section 12 (3) (b)"},
  {say:"Both waits apply. The 4 weeks end long before her birthday, so the later date wins: the benefit can start on her 18th birthday.",
   on:{head:[180,28,"Starts at 18"],line:[180,120],t0:[30,120],l0:[40,160,"Accident"],age:[93,120],t18:[156,120],l18:[156,160,"18th birthday"],pay:[243,120],pL:[243,88,"can be paid"],aL:[180,190,"the later wait wins"]}},
  {say:"And it ends: no non-earner benefit is paid for more than 104 weeks after the accident. Section 12 (3) (c).",
   on:{head:[180,28,"Ends at 104 weeks"],line:[180,120],t0:[30,120],l0:[40,160,"Accident"],age:[93,120],t18:[156,120],l18:[156,160,"18th birthday"],pay:[243,120],pL:[243,88,"can be paid"],t104:[330,120],l104:[318,160,"104 weeks"]},cite:"SABS, section 12 (3) (c)"},
  {say:"Compare a student who is 22. The age wait doesn't apply, so only the 4 weeks count: the benefit can start after the first 4 weeks.",
   on:{head:[180,28,"Age 22: after 4 weeks"],line:[180,120],t0:[30,120],l0:[40,160,"Accident"],wait:[36,120],pay22:[186,120],pL:[186,88,"can be paid"],t104:[330,120],l104:[318,160,"104 weeks"],wL:[120,190,"first 4 weeks: not paid"]}}],
 quiz:{
  q:"A 22-year-old full-time university student, covered by a policy with the optional non-earner benefit, now has a complete inability to carry on a normal life. When may the benefit start?",
  o:["After the first week of disability","After the first four weeks after the onset of the complete inability","Only after 104 weeks","Only once the student turns 25"],a:1,
  yes:"Right: after the first 4 weeks.",no:"Not yet. Try again, or look at the steps.",
  steps:["The 4-week wait applies to everyone: nothing for the first 4 weeks (s. 12 (3) (a)).","The age wait is only for people under 18 (s. 12 (3) (b)). At 22 it doesn't apply.","So it can start <b>after the first four weeks</b>. One week is the income replacement wait, not this one."]},
 noteShort:"The line is drawn roughly to scale: 104 weeks is about two years. The 17-year-old is our practice question (exam 2).",
 note:"Mainly for someone who doesn't qualify for income replacement; students and recent graduates can get it too (s. 12 (1)). Not paid if the person chose the income replacement or caregiver benefit instead (s. 12 (3) (d)). The line is drawn roughly to scale: 104 weeks is about two years. The 17-year-old is our practice question (exam 2).",
 source:{t:"Statutory Accident Benefits Schedule, O. Reg. 34/10 (e-Laws, version from July 1, 2026), section 12 (3)",
  u:"https://www.ontario.ca/laws/regulation/100034"}},
{id:"coinsurance-math",d:"hab",one:true,
 title:"Co-insurance: insured too low, or insured enough",
 ex:{say:"a $400,000 home",nums:[/\$400,000/,/\$240,000/],short:"co-insurance, insured too low or insured enough"},
 sub:"Home and commercial property, co-insurance clause",
 about:"Two cases. Insured too low: a $400,000 home, an 80% clause, insured for $240,000, a $100,000 loss: the insurer pays $75,000. Insured enough: a $500,000 warehouse, a 90% clause, insured for $450,000, a $40,000 loss: the whole $40,000 is paid. Step by step, with the wrong ways to do each.",
 asks:{d:["hab","com"],re:/co-?insurance/i},   // every co-insurance question, with or without numbers
 height:220,
 parts:{
  head:{kind:"text",size:"l"},val:{kind:"box",w:300,h:36,tone:"plain"},req:{kind:"box",w:240,h:36,tone:"other"},car:{kind:"box",w:180,h:36,tone:"a"},
  valL:{kind:"text",size:"s"},reqL:{kind:"text",size:"s"},carL:{kind:"text",size:"s",tone:"a"},
  pay:{kind:"box",w:225,h:40,tone:"a"},own:{kind:"box",w:75,h:40,tone:"b"},payL:{kind:"text",size:"s",tone:"a"},ownL:{kind:"text",size:"s",tone:"b"},sum:{kind:"text",size:"m"},
  req9:{kind:"box",w:270,h:36,tone:"other"},car9:{kind:"box",w:270,h:36,tone:"a"},full:{kind:"box",w:300,h:40,tone:"a"},
  t1:{kind:"text",size:"s",tone:"b"},t2:{kind:"text",size:"s",tone:"b"},t3:{kind:"text",size:"s",tone:"b"}},
 steps:[
  {say:"A home is worth $400,000. Its policy has an 80% co-insurance clause, and the owner insured it for $240,000. A fire causes a $100,000 loss.",
   cap:"Home worth $400,000, insured for $240,000",on:{head:[180,28,"Worth $400,000"],val:[180,78,"$400,000"],valL:[180,110,"value of the home"],car:[120,150,"$240,000"],carL:[120,182,"insured for"],sum:[180,208,"a fire: $100,000 loss"]}},
  {say:"The clause sets the insurance required: 80% of $400,000 is $320,000.",
   cap:"Required: $400,000 × 80 ÷ 100 = $320,000",on:{head:[180,28,"Required: 80%"],val:[180,78,"$400,000"],valL:[180,110,"value of the home"],req:[150,150,"$320,000"],reqL:[150,182,"required: $400,000 × 80 ÷ 100"]}},
  {say:"She carried $240,000. That is 3/4 of the $320,000 required.",
   cap:"Carried: $240,000 ÷ $320,000 = 3/4",on:{head:[180,28,"Carried: 3/4"],req:[150,78,"$320,000"],reqL:[150,110,"required"],car:[120,150,"$240,000"],carL:[180,182,"carried: $240,000 ÷ $320,000 = 3/4"]}},
  {say:"So the insurer pays only 3/4 of the loss: 3/4 of $100,000 is $75,000.",
   cap:"Insurer pays 3/4 of $100,000: $75,000",on:{head:[180,28,"Paid: 3/4 of the loss"],pay:[142.5,100,"$75,000"],own:[292.5,100,"$25,000"],payL:[142.5,140,"insurer pays $75,000"],sum:[180,190,"loss: $100,000"]}},
  {say:"She pays the other $25,000 herself. That is the penalty for insuring too low.",
   cap:"She pays $25,000: the penalty",on:{head:[180,28,"She pays $25,000"],pay:[142.5,100,"$75,000"],own:[292.5,100,"$25,000"],payL:[142.5,140,"insurer"],ownL:[292.5,140,"she pays"],sum:[180,190,"the penalty"]}},
  {say:"Two traps. $80,000, 80% of the loss, is wrong: the 80% sets the insurance required, not the % paid. $60,000 is wrong too: it divides $240,000 by the full $400,000 value, not the $320,000 required.",
   cap:"Traps: not $80,000, not $60,000",on:{head:[180,28,"Not $80,000, not $60,000"],pay:[142.5,100,"$75,000"],own:[292.5,100,"$25,000"],payL:[142.5,140,"carried ÷ required × loss"],sum:[180,190,"$240,000 ÷ $320,000 × $100,000"]}},
  {say:"Now the other case: insured enough. A warehouse is worth $500,000. Its policy has a 90% co-insurance clause, and the owner insured it for $450,000. A covered loss of $40,000 occurs.",
   cap:"Warehouse worth $500,000, insured for $450,000",on:{head:[180,28,"Case 2: worth $500,000"],val:[180,78,"$500,000"],valL:[180,110,"value of the warehouse"],car9:[165,150,"$450,000"],carL:[165,182,"insured for"],sum:[180,208,"a covered loss: $40,000"]}},
  {say:"The clause sets the insurance required: 90% of $500,000 is $450,000.",
   cap:"Required: $500,000 × 90 ÷ 100 = $450,000",on:{head:[180,28,"Required: 90%"],val:[180,78,"$500,000"],valL:[180,110,"value of the warehouse"],req9:[165,150,"$450,000"],reqL:[165,182,"required: $500,000 × 90 ÷ 100"]}},
  {say:"The owner carried $450,000, the whole amount required. $450,000 divided by $450,000 is 1: the clause is met.",
   cap:"Carried = required: the clause is met",on:{head:[180,28,"Carried = required"],req9:[165,78,"$450,000"],reqL:[165,110,"required"],car9:[165,150,"$450,000"],carL:[180,182,"carried ÷ required = 1"]}},
  {say:"So there is no penalty. The insurer pays the whole $40,000 loss, before any deductible.",
   cap:"Insurer pays the whole $40,000",on:{head:[180,28,"Paid: the whole loss"],full:[180,100,"$40,000"],payL:[180,140,"all $40,000, before any deductible"],sum:[180,190,"the clause is met: no penalty"]}},
  {say:"Three traps. $36,000: the 90% sets the insurance required, not the % paid. $32,400 takes 90% twice. $45,000 is more than the $40,000 loss; insurance never pays more than the loss.",
   cap:"Traps: $36,000, $32,400, $45,000",on:{head:[180,28,"Three traps"],full:[180,72,"$40,000"],t1:[180,118,"$36,000: 90% of the loss ✕"],t2:[180,150,"$32,400: 90% taken twice ✕"],t3:[180,182,"$45,000: more than the loss ✕"]}}],
 quiz:{
  q:"A building worth $1,000,000 is insured for $600,000 under a policy with an 80% coinsurance clause. A $80,000 fire loss occurs. Ignoring the deductible, how much does the insurer pay?",
  o:["$48,000","$60,000","$64,000","$80,000"],a:1,
  yes:"Right: $60,000.",no:"Not yet. Try again, or look at the steps.",
  steps:["Required: $1,000,000 × 80 ÷ 100 = $800,000.","Carried: $600,000 ÷ $800,000 = 3/4.","Paid: 3/4 × $80,000 = <b>$60,000</b>."]},
 note:"The first example is the one in Lesson 4 and on the night-before page; the second is mock exam 1, #8; the question is mock exam 1, #4. Deductibles are left out here. Co-insurance clauses differ by policy, so read the wording.",
 source:{t:"general insurance principle (not in RIBO's exam book)"}},
{id:"cancel-notice",d:"auto",manual:true,
 title:"When the insurer cancels: the reason, the notice days, the refund",
 sub:"OAP 1, section 1.7, and Statutory Condition 11",
 about:"Why an insurer may cancel in and after the first 60 days, how many days' notice it gives by registered mail and by other ways, when the count starts, and what you get back.",
 asks:{d:["auto"],re:[/\bcancel|\bterminat/i,/\b(insurer|registered mail|notice|non-payment|refund|short rate|in force|in effect)\b/i]},
 height:230,
 parts:{
  head:{kind:"text",size:"l"},ins:{kind:"box",w:120,h:44,tone:"other"},arr:{kind:"text",size:"l"},you:{kind:"person",tone:"a"},youL:{kind:"text",size:"s"},
  d60:{kind:"box",w:100,h:34,tone:"other"},aft:{kind:"box",w:200,h:34,tone:"a"},d60L:{kind:"text",size:"s"},aftL:{kind:"text",size:"s",tone:"a"},
  r30:{kind:"box",w:240,h:30,tone:"a"},p10:{kind:"box",w:80,h:30,tone:"b"},r15:{kind:"box",w:120,h:30,tone:"a"},p5:{kind:"box",w:40,h:30,tone:"b"},
  rL:{kind:"text",size:"s",tone:"a"},pL:{kind:"text",size:"s",tone:"b"},
  m0:{kind:"box",w:96,h:40,tone:"plain"},m1:{kind:"box",w:96,h:40,tone:"plain"},m2:{kind:"box",w:96,h:40,tone:"a"},g1:{kind:"text",size:"s"},g2:{kind:"text",size:"s",tone:"a"},
  line1:{kind:"text",size:"s"},line2:{kind:"text",size:"s"},line3:{kind:"text",size:"s"},
  q1:{kind:"text",size:"s",tone:"a"},q2:{kind:"text",size:"s",tone:"a"},q3:{kind:"text",size:"s",tone:"a"},q4:{kind:"text",size:"s",tone:"a"}},
 steps:[
  {say:"Your insurer wants to cancel your auto policy. Two things set the rules: why it cancels, and how it sends you the notice.",
   on:{head:[180,28,"The insurer cancels"],ins:[90,110,"Insurer"],arr:[180,118,"→"],you:[270,106],youL:[270,152,"You"]}},
  {say:"Why. In the first 60 days, it may cancel only for a reason it has filed with FSRA. After 60 days, only for four reasons: non-payment, false particulars of the car, knowingly misrepresenting or not disclosing what the application asked, or a material change in risk. OAP 1, 1.7.2.",
   on:{head:[180,28,"Why: the 60-day line"],d60:[80,96,"60 days"],aft:[230,96,"after"],d60L:[80,136,"a reason filed"],line1:[80,154,"with FSRA"],aftL:[230,134,"only 4 reasons:"],q1:[230,156,"non-payment"],q2:[230,176,"false details of the car"],q3:[230,196,"misrepresentation"],q4:[230,216,"material change in risk"]}},
  {say:"A missed payment, first or second notice: 30 days by registered mail; 10 days in person, by prepaid courier, or electronically if you agreed to that. OAP 1, 1.7.3; Statutory Condition 11 (1.2).",
   on:{head:[180,28,"Missed payment"],r30:[160,90,"30 days"],rL:[160,124,"registered mail"],p10:[80,162,"10"],pL:[220,162,"in person, courier, electronic"],line2:[220,184,"(electronic: if you agreed)"],line1:[180,212,"1st or 2nd non-payment notice"]}},
  {say:"To keep the policy, pay what is due plus the administration fee by noon on the business day before the last day. If not, it ends at 12:01 a.m. on the last day. OAP 1, 1.7.3; Statutory Condition 11 (1.3), (1.5).",
   on:{head:[180,28,"Keep it: pay by noon"],r30:[160,90,"30 days"],rL:[160,124,"registered mail"],line3:[180,158,"what is due + administration fee"],line1:[180,180,"by 12:00 noon, the business day before"],line2:[180,202,"or it ends 12:01 a.m. on the last day"]}},
  {say:"Any other reason, or a missed payment after two earlier non-payment notices in the term: 15 days by registered mail; 5 days in person, by prepaid courier, or electronically. OAP 1, 1.7.4; Statutory Condition 11 (1.1), (1.7).",
   on:{head:[180,28,"Other reasons"],r15:[100,90,"15 days"],rL:[100,124,"registered mail"],p5:[60,162,"5"],pL:[200,162,"in person, courier, electronic"],line1:[180,200,"or after 2 earlier non-payment notices"]}},
  {say:"When the count starts. Registered mail counts as given the day after mailing, so the period starts on the second day after mailing. Courier: the day after the delivery record. Electronic: the day after it is sent. OAP 1, 1.7.3 and 1.7.4; Statutory Condition 11 (5), (5.1).",
   on:{head:[180,28,"Registered mail clock"],m0:[64,100,"mailed"],m1:[180,100,"+1 day"],m2:[296,100,"+2 days"],g1:[180,140,"counts as given"],g2:[296,140,"count starts"],line1:[180,176,"courier: day after the delivery record"],line2:[180,198,"electronic: day after it is sent"]}},
  {say:"The refund. When the insurer cancels, it is pro rata: you pay only for the days you were covered (OAP 1, 1.7.2). When you cancel, it is short rate: what you owe includes the insurer's handling costs. A minimum premium on the Certificate is not refunded. OAP 1, 1.7.1 and 1.7.2; Statutory Condition 11 (3), (4).",
   on:{head:[180,28,"Refund: who cancels?"],d60:[90,100,"Insurer"],aft:[250,100,"You"],d60L:[90,140,"pro rata"],aftL:[250,140,"short rate"],line1:[90,162,"days covered"],line2:[250,162,"+ handling costs"],line3:[180,200,"minimum premium: not refunded"]}}],
 quiz:{
  q:"An insurer cancels an auto policy for a material change in risk and delivers the notice personally to the insured. What is the minimum notice?",
  o:["5 days","10 days","15 days","30 days"],a:0,
  yes:"Right: 5 days.",no:"Not yet. Try again, or look at the steps.",
  steps:["A material change in risk is not a missed payment, so the 'other reasons' row applies (1.7.4).","Delivered in person: <b>5 days</b>. By registered mail it would be 15."]},
 note:"The day counts are the same in and after the first 60 days; what changes is why the insurer may cancel. The question is mock exam 1, #46.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 sections 1.7.1 to 1.7.4 and Statutory Condition 11",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"uninsured-car-damage",d:"auto",manual:true,
 title:"Uninsured driver hits your car: $25,000 at most, $300 deductible",
 ex:{say:"$6,000 of damage",nums:[/\$6,000/],short:"uninsured driver hits your car, $25,000 at most, $300 deductible"},
 at:{re:/never identified|hit-and-run/i,k:3,title:"Hit-and-run: Section 5 pays nothing for the car"},   // task 346: a hit-and-run question opens on its own step
 sub:"OAP 1, sections 5.2.3 and 6.1",
 about:"An identified driver with no insurance damages your car: Section 5 pays, less $300, up to $25,000. A hit-and-run driver who is never found: Section 5 pays nothing for the car. Found later: it depends on whether that car is insured.",
 asks:{d:["auto"],re:[/\b(uninsured|unidentified|hit-and-run)\b/i,/\b(car|automobile|vehicle)\b[^?]*\bdamage|\bdamages?\b[^?]*\b(car|automobile|vehicle)\b/i],not:/\binjur|\b9[05]%/i},
 height:220,
 parts:{
  head:{kind:"text",size:"l"},mine:{kind:"car",tone:"a",lamp:1},them:{kind:"car",tone:"other",lamp:1},hit:{kind:"burst"},
  mineL:{kind:"text",size:"s",tone:"a"},themL:{kind:"text",size:"s"},
  dmg:{kind:"box",w:300,h:40,tone:"plain"},pay:{kind:"box",w:285,h:40,tone:"a"},ded:{kind:"box",w:15,h:40,tone:"b"},
  fork:{kind:"brace",w:170,tone:"plain"},no:{kind:"box",w:150,h:32,tone:"plain"},yes:{kind:"box",w:150,h:32,tone:"plain"},   // task 388: found later, two ways
  no1:{kind:"text",size:"s"},no2:{kind:"text",size:"s"},no3:{kind:"text",size:"s"},yes1:{kind:"text",size:"s"},yes2:{kind:"text",size:"s"},yes3:{kind:"text",size:"s"},
  payL:{kind:"text",size:"s",tone:"a"},dedL:{kind:"text",size:"s",tone:"b"},line1:{kind:"text",size:"s"},line2:{kind:"text",size:"s"}},
 steps:[
  {say:"An identified driver with no insurance hits your client's car: $6,000 of damage. The client has only the mandatory coverages.",
   on:{head:[180,28,"Identified, no insurance"],mine:[220,110],them:[130,110],hit:[176,96],mineL:[220,150,"your client"],themL:[120,150,"no insurance"],line1:[180,180,"damage: $6,000"],line2:[180,204,"client: mandatory coverages only"]}},
  {say:"Section 5, Uninsured Automobile, pays what your client could legally recover from that owner or driver: damage to the car, loss of its use, and its contents. OAP 1, 5.2.3.",
   on:{head:[180,28,"Section 5 pays"],mine:[220,110],them:[130,110],hit:[176,96],mineL:[220,150,"your client"],themL:[120,150,"identified"],line1:[180,180,"the car, its use and its contents"]}},
  {say:"It pays up to $25,000 for the car and its contents together, after a $300 deductible. Here: $6,000 minus $300 is $5,700.",
   on:{head:[180,28,"Paid: $5,700"],dmg:[180,80,"$6,000 damage"],pay:[172.5,140,"$5,700"],ded:[322.5,140,""],payL:[172.5,180,"Section 5 pays"],dedL:[300,110,"$300"],line2:[180,204,"most it pays: $25,000"]}},
  {say:"Now a hit-and-run: the driver is never identified. Section 5 does not pay for the car. Optional Loss or Damage coverage, if your client bought it, may pay. OAP 1, 5.2.3, note.",
   on:{head:[180,28,"Hit-and-run: not Section 5"],mine:[220,110],them:[60,110],hit:[176,96],mineL:[220,150,"your client"],themL:[60,150,"never found"],line1:[180,180,"car: optional Loss or Damage only"]}},
  // task 388: OAP 1 has no "found later" sentence; these two apply its own wording (5.1.2, 5.2.3; 6.1, 6.4.1), and say so
  {say:"The hit-and-run driver is found later, and that car has no insurance. The driver is now identified, so Section 5 pays what your client could legally recover for the car: up to $25,000, after the $300 deductible. OAP 1 has no “found later” rule: this is its wording applied. OAP 1, 5.1.2 and 5.2.3.",cite:"The policy's wording applied: OAP 1, 5.1.2 and 5.2.3",
   on:{head:[180,28,"Found later, not insured"],them:[180,72],fork:[180,98,null,null,180],no:[95,124,"Not insured","b"],yes:[265,124,"Insured"],no1:[95,164,"Section 5 pays"],no2:[95,186,"up to $25,000,"],no3:[95,206,"less $300"]}},
  {say:"Found later, and that car is insured: your client's own insurer pays under Direct Compensation - Property Damage (DCPD), for the part that is not your client's fault. The accident must be in Ontario. This too is the policy's wording applied. OAP 1, 6.1 and 6.4.1.",cite:"The policy's wording applied: OAP 1, 6.1 and 6.4.1",
   on:{head:[180,28,"Found later, insured"],them:[180,72],fork:[180,98,null,null,180],no:[95,124,"Not insured","plain"],yes:[265,124,"Insured","a"],no1:[95,164,"Section 5 pays"],no2:[95,186,"up to $25,000,"],no3:[95,206,"less $300"],yes1:[265,164,"DCPD pays"],yes2:[265,186,"from the client's"],yes3:[265,206,"own insurer"]}},
  {say:"Injuries are different: Section 5 also covers your client's injuries caused by an uninsured or an unidentified car. When injuries and car damage are both claimed, see the 95% and 5% explainer. OAP 1, 5.2.1 and 5.5.",
   on:{head:[180,28,"Injuries: still Section 5"],mine:[220,110],them:[60,110],mineL:[220,150,"your client"],themL:[60,150,"never found"],line1:[180,180,"injuries: Section 5 (5.2.1)"],line2:[180,204,"car: not Section 5"]}}],
 quiz:{
  q:"A hit-and-run driver who is never identified damages your client's parked car. Which coverage can pay for the damage to the car?",
  o:["Optional Loss or Damage Coverage, if bought","Direct Compensation - Property Damage","Uninsured Automobile Coverage, less $300","Accident Benefits"],a:0,
  yes:"Right: only optional Loss or Damage.",no:"Not yet. Try again, or look at the steps.",
  steps:["The driver is never identified, so Section 5 doesn't pay for the car (5.2.3, note).","DCPD needs another car that is insured, which can't be shown here (6.1). Accident Benefits are for injuries.","So: <b>optional Loss or Damage Coverage, if bought</b>."]},
 noteShort:"The $6,000 example is mock exam 1, #79; the question is #82.",
 note:"Section 5 pays the lower of the repair cost and the car's actual cash value, minus the deductible (5.4.4), and never more than the minimum liability limits (5.7.1). DCPD also needs the other car's insurer to be licensed in Ontario or filed with FSRA, and your client not to have opted out of DCPD (6.1). The $6,000 example is mock exam 1, #79; the question is #82.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 sections 5.1.2, 5.2.1, 5.2.3, 5.5, 6.1 and 6.4.1",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
/* task 696: five pictures for rules that are easy to mix up: what fault changes, a left turn at a light, a borrowed car, who needs which licence, one letter with two meanings */
{id:"what-fault-changes",d:"auto",one:true,
 title:"What does fault change?",
 sub:"OAP 1, sections 1, 3.3, 6.4.1 and 7.3",
 about:"The same accident with you not at fault, half at fault and fully at fault. Accident Benefits never move. Liability and Collision grow with your fault. DCPD shrinks.",
 height:222,
 parts:{
  head:{kind:"text",size:"l"},
  abL:{kind:"text",size:"s"},liL:{kind:"text",size:"s"},dcL:{kind:"text",size:"s"},coL:{kind:"text",size:"s"},
  abT:{kind:"box",w:220,h:32,tone:"plain"},liT:{kind:"box",w:220,h:32,tone:"plain"},dcT:{kind:"box",w:220,h:32,tone:"plain"},coT:{kind:"box",w:220,h:32,tone:"plain"},
  abF:{kind:"box",w:220,h:32,tone:"a"},liH:{kind:"box",w:110,h:32,tone:"b"},liF:{kind:"box",w:220,h:32,tone:"b"},
  dcF:{kind:"box",w:220,h:32,tone:"a"},dcH:{kind:"box",w:110,h:32,tone:"a"},coH:{kind:"box",w:110,h:32,tone:"other"},coF:{kind:"box",w:220,h:32,tone:"other"}},
 steps:[
  {say:"Two insured cars collide in Ontario. You are not at fault. Your Accident Benefits pay for your injuries. DCPD pays for the damage to your car. Liability and Collision pay nothing.",
   cap:"0% at fault: DCPD fixes your car",cite:"OAP 1, 3.3, 6.4.1, 7.3",
   on:{head:[180,26,"You are 0% at fault"],abL:[58,68,"Your injuries"],liL:[58,110,"Liability"],dcL:[58,152,"DCPD"],coL:[58,194,"Collision"],abT:[240,64,""],liT:[240,106,"0%"],dcT:[240,148,""],coT:[240,190,"0%"],abF:[240,64,"Accident Benefits"],dcF:[240,148,"100%"]}},
  {say:"Now you are half at fault. Accident Benefits stay the same. Liability answers for your half of what others can claim from you, such as injuries. Their insured car is paid by its own DCPD. Your DCPD pays the half of your car you didn't cause. Collision, if you bought it, pays your half.",
   cap:"50% at fault: DCPD and Collision each pay half",cite:"OAP 1, 3.3, 6.2, 6.4.1, 7.3",
   on:{head:[180,26,"You are 50% at fault"],abL:[58,68,"Your injuries"],liL:[58,110,"Liability"],dcL:[58,152,"DCPD"],coL:[58,194,"Collision"],abT:[240,64,""],liT:[240,106,""],dcT:[240,148,""],coT:[240,190,""],abF:[240,64,"Accident Benefits"],liH:[185,106,"50%"],dcH:[185,148,"50%"],coH:[185,190,"50%"]}},
  {say:"Now you are fully at fault. Accident Benefits still stay the same. Liability answers for what others can claim from you, such as injuries. Their insured car is paid by its own DCPD. Your DCPD pays nothing. Only Collision, if you bought it, pays for your car.",
   cap:"100% at fault: only Collision fixes your car",cite:"OAP 1, 3.3, 6.2, 6.4.1, 7.3",
   on:{head:[180,26,"You are 100% at fault"],abL:[58,68,"Your injuries"],liL:[58,110,"Liability"],dcL:[58,152,"DCPD"],coL:[58,194,"Collision"],abT:[240,64,""],liT:[240,106,""],dcT:[240,148,"0%"],coT:[240,190,""],abF:[240,64,"Accident Benefits"],liF:[240,106,"100%"],coF:[240,190,"100%"]}},
  {say:"Remember: fault never changes your Accident Benefits. They apply regardless of who caused the accident. Fault moves the other three.",
   cap:"Accident Benefits: the same at any fault",cite:"OAP 1, Section 1",
   on:{head:[180,26,"Fault moves only three"],abL:[58,68,"Your injuries"],liL:[58,110,"Liability"],dcL:[58,152,"DCPD"],coL:[58,194,"Collision"],abT:[240,64,""],liT:[240,106,"grows with your fault"],dcT:[240,148,"shrinks with your fault"],coT:[240,190,"grows with your fault"],abF:[240,64,"always the same"]}}],
 quiz:{
  q:"You are 100% at fault in an accident in Ontario, and you are injured. The other car is insured. You have only the mandatory coverages. What does your own policy pay you?",
  o:["Nothing, because the accident was your fault","Accident Benefits for your injuries, nothing for your car","Accident Benefits for your injuries and DCPD for your car","DCPD for your car, nothing for your injuries"],a:1,
  why:{0:"Not nothing: Accident Benefits apply regardless of who caused the accident.",2:"DCPD pays only the part you didn't cause. At 100% at fault that part is zero (6.4.1).",3:"The other way round: your injuries are covered, and DCPD pays zero at 100% at fault (6.4.1)."},
  yes:"Right: injuries yes, car no.",no:"Not yet. Try again, or look at the steps.",
  steps:["Your injuries: Accident Benefits, whoever caused the accident.","Your car: DCPD pays the part you didn't cause. Here that is 0%.","Your part of the car's damage needs Collision, which is optional. You don't have it."]},
 noteShort:"The bars show how much of each loss the coverage answers for, before limits and deductibles.",
 note:"The bars show how much of each loss the coverage answers for, before limits and deductibles. You didn't elect out of DCPD. In the cases listed in OAP 1, 4.3, such as driving without insurance, some optional Accident Benefits are not paid.",
 source:{t:"OAP 1, Ontario Automobile Policy (FSRA, PDF), OAP 1-EN.5 (07-2026), sections 1, 3.3, 4, 6.4.1, 7.1.1 and 7.3",
  u:"https://www.fsrao.ca/media/14931/download"}},
{id:"left-turn-light",d:"auto",manual:true,
 title:"Left turn at a traffic light: who is at fault?",
 sub:"Fault Determination Rules (Reg. 668), sections 12 (5), 15 (2) and 4 (2)",
 about:"B turns left across A's path: B is 100% at fault. If A also ran the light, two rules clash, 100% and 0%, and each driver is 50% at fault.",
 asks:{d:["auto"],re:/\bturn(s|ing|ed)? left\b[^?]*\b(opposite|oncoming|coming the other way|red light)|\bleft turn\b[^?]*\b(opposite|oncoming|red light)/i,not:/overtak|pass(es|ing)? her/i},
 height:246,
 parts:{
  side:{kind:"road",w:100,h:92,lanes:1},road:{kind:"road",w:360,h:96,lanes:2},
  head:{kind:"text",size:"l"},A:{kind:"car",tone:"a"},B:{kind:"car",tone:"b",lamp:1},hit:{kind:"burst"},
  aL:{kind:"text",size:"m",tone:"a"},bL:{kind:"text",size:"m",tone:"b"},low:{kind:"text",size:"s"},
  r1:{kind:"box",w:160,h:44,tone:"b"},r2:{kind:"box",w:160,h:44,tone:"a"},t1:{kind:"text",size:"s"},t2:{kind:"text",size:"s"},res:{kind:"box",w:330,h:44,tone:"other"}},
 steps:[
  {say:"An intersection with traffic lights. A drives straight through. B comes the other way and wants to turn left, across A's path.",cite:"Fault Determination Rules, section 12 (5)",
   on:{head:[180,28,"B wants to turn left"],side:[180,92],road:[180,162],B:[70,194],A:[300,146],aL:[300,112,"← A"],bL:[70,232,"B →"]}},
  {say:"B turns left into A's path and they collide. B is 100% at fault, A is not at fault. Fault Determination Rules, section 12 (5).",
   on:{head:[180,28,"B 100% · A 0%"],side:[180,92],road:[180,162],B:[172,162,null,null,-35],A:[240,146],hit:[206,136],aL:[290,112,"A 0%"],bL:[90,180,"B 100%"]}},
  {say:"But what if A drove through a red light? Then a second rule fits too: the driver who fails to obey the signal is 100% at fault. Fault Determination Rules, section 15 (2).",
   on:{head:[180,28,"But A ran the light"],side:[180,92],road:[180,162],B:[172,162,null,null,-35],A:[240,146],hit:[206,136],aL:[290,112,"A 100%"],bL:[90,180,"B 0%"],low:[180,232,"by this second rule alone"]}},
  {say:"Two cars, and two rules that say 100% and 0% for the same driver. The law then sets 50% for each. Fault Determination Rules, section 4 (2).",
   on:{head:[180,28,"Two rules clash"],t1:[95,66,"left turn: 12 (5)"],r1:[95,100,"B 100% · A 0%"],t2:[265,66,"the light: 15 (2)"],r2:[265,100,"B 0% · A 100%"],res:[180,176,"B 50% · A 50%"],low:[180,222,"section 4 (2)"]}},
  {say:"A yellow light? The fault rules name no colours. They only ask if a driver failed to obey the signal. Going through on yellow is allowed when it isn't safe to stop, so yellow alone doesn't take the fault off B.",cite:"Fault Determination Rules, section 15 (2) · Highway Traffic Act, s. 144 (15), not in the exam book",
   on:{head:[180,28,"On yellow?"],side:[180,92],road:[180,162],B:[172,162,null,null,-35],A:[240,146],hit:[206,136],aL:[300,112,"A obeyed?"],bL:[80,180,"B 100%"],low:[180,232,"no colours in the fault rules"]}},
  {say:"Remember: a left turn into an oncoming car is at fault, unless the other car also ran the light. Then it is 50 and 50.",cite:"Fault Determination Rules, sections 12 (5), 15 (2), 4 (2)",
   on:{head:[180,28,"Left turn = at fault"],t1:[180,70,"the other car obeyed the light"],r1:[180,104,"B 100%"],t2:[180,152,"the other car ran the light"],res:[180,186,"B 50% · A 50%"]}}],
 quiz:{
  q:"Kim turns left at an intersection with traffic lights and hits Lee, who is coming the other way. Nobody ran the light. What is Kim's % of fault?",
  o:["0%","25%","50%","100%"],a:3,
  why:{0:"0% is Lee's fault here: Kim turned into Lee's path.",1:"25% is for a left-turning car hit by a car that is overtaking it, s. 10 (5).",2:"50% needs a second rule against Lee, such as running the light. Nobody ran it here."},
  yes:"Right: 100%.",no:"Not yet. Try again, or look at the steps.",
  steps:["Kim turned left into Lee's path: Kim 100%, Lee 0% (s. 12 (5)).","Lee obeyed the light, so no second rule applies.","So <b>Kim 100%</b>."]},
 noteShort:"These rules set fault for insurance only. The police use the Highway Traffic Act, which is not in the exam book.",
 note:"These rules set fault for insurance only. The police use the Highway Traffic Act, which is not in the exam book. If a driver is charged with an offence listed in s. 20, the ordinary rules of law can decide instead.",
 source:{t:"Fault Determination Rules, R.R.O. 1990, Reg. 668 (e-Laws, current to Nov 27, 2026), sections 4, 12 and 15",
  u:"https://www.ontario.ca/laws/regulation/900668"}},
{id:"borrowed-car",d:"auto",manual:true,
 title:"You borrow a friend's car: who pays what?",
 sub:"OAP 1, sections 2.2.3, 6.2 and 7.1.1",
 about:"You crash a friend's insured car in Ontario. For other people's claims the friend's policy pays first. Your injuries: your Accident Benefits go with you. The friend's car: the friend's DCPD and Collision, not yours, unless you have OPCF 27.",
 height:236,
 parts:{
  head:{kind:"text",size:"l"},car:{kind:"car",tone:"other"},you:{kind:"person",tone:"a"},hit:{kind:"burst"},carL:{kind:"text",size:"s"},youL:{kind:"text",size:"s",tone:"a"},
  n1:{kind:"box",w:156,h:44,tone:"other"},n2:{kind:"box",w:156,h:44,tone:"a"},t1:{kind:"text",size:"s"},t2:{kind:"text",size:"s"},
  w1:{kind:"box",w:330,h:44,tone:"a"},w2:{kind:"box",w:330,h:44,tone:"other"},low:{kind:"text",size:"s"}},
 steps:[
  {say:"You borrow a friend's car now and then. The friend said yes. The car is on the friend's own policy, and you have your own policy too. You crash in Ontario.",cite:"OAP 1, 2.2.3",
   on:{head:[180,28,"You borrow a car"],you:[90,120],youL:[90,176,"you: your policy"],car:[260,130],hit:[308,110],carL:[260,176,"friend's policy"]}},
  {say:"Other people claim from you, for example for injuries. The friend's Liability pays first, because the car is on that policy. Your own Liability pays only above it.",cite:"OAP 1, 2.2.3, 3.2 · Insurance Act, s. 277 (1), not in the exam book",
   on:{head:[180,28,"Other people's claims"],t1:[95,74,"first"],n1:[95,108,"friend's Liability"],t2:[265,74,"then, above it"],n2:[265,108,"your Liability"],low:[180,170,"liability follows the car first"]}},
  {say:"You are injured. Your own Accident Benefits go with you into the friend's car, whoever caused the accident.",cite:"OAP 1, Section 1, 2.2.3",
   on:{head:[180,28,"Your injuries"],you:[180,92],w1:[180,160,"your Accident Benefits"],low:[180,210,"whoever caused it"]}},
  {say:"The friend's car is damaged. The part you didn't cause: the friend's own DCPD, not yours. The other car must be insured.",cite:"OAP 1, 2.2.3 (condition 7), 6.1, 6.2",
   on:{head:[180,28,"The friend's car"],car:[180,96],t1:[180,130,"the part you didn't cause"],w2:[180,164,"friend's DCPD"],low:[180,214,"not your DCPD"]}},
  {say:"The part you caused: the friend's Collision, if the friend bought it. Your own Collision doesn't follow you. OPCF 27 on your policy can cover damage to a borrowed car that you are legally responsible for.",cite:"OAP 1, 2.2.3, 7.1.1 · OPCF 27",
   on:{head:[180,28,"The friend's car"],t1:[180,66,"the part you caused"],w2:[180,100,"friend's Collision, if bought"],t2:[180,146,"or, if you have it"],w1:[180,180,"your OPCF 27"]}},
  {say:"Remember: people first. Your Liability and Accident Benefits go with you. Repairs stay with the car: the friend's policy, unless you have OPCF 27.",cite:"OAP 1, 2.2.3",
   on:{head:[180,28,"Remember"],t1:[180,70,"goes with you"],w1:[180,104,"Liability · Accident Benefits"],t2:[180,152,"stays with the car"],w2:[180,186,"DCPD · Collision"]}}],
 quiz:{
  q:"You drive a friend's insured car in Ontario and hit another insured car. You are 100% at fault. You have no OPCF 27, and your friend has no Collision. Who pays to fix your friend's car?",
  o:["Your DCPD","Your friend's DCPD","Your own Collision","No policy: DCPD pays 0%, and there is no Collision on that car"],a:3,
  why:{0:"Your DCPD never pays here: the car is described in your friend's own policy (2.2.3, condition 7).",1:"DCPD pays only the part you didn't cause. You caused 100%, so it pays 0% (6.4.1).",2:"Collision is not on the list of coverages that go with you into another car (2.2.3)."},
  yes:"Right: no policy pays.",no:"Not yet. Try again, or look at the steps.",
  steps:["The part you didn't cause goes to your friend's DCPD. Here that part is 0%.","The part you caused needs Collision on your friend's policy. Your friend didn't buy it.","OPCF 27 on your policy could have helped. You don't have it.","So no policy pays for the car."]},
 noteShort:"Only for a car you borrow now and then. A car you regularly use or that your household owns gets only Accident Benefits.",
 note:"Only for a car you borrow now and then. A car you regularly use, or that someone in your home or your employer owns, gets only your Accident Benefits (2.2.3, condition 5). Your Certificate must show a premium for each coverage. The whole list of conditions is in 2.2.3.",
 source:{t:"OAP 1, Ontario Automobile Policy (FSRA, PDF), OAP 1-EN.5 (07-2026), sections 2.2.3, 3.2, 6 and 7",
  u:"https://www.fsrao.ca/media/14931/download"}},
{id:"contract-policy",d:"gen",manual:true,
 title:"Contract or policy?",
 sub:"Insurance Act, s. 1",
 about:"The contract is the deal. The policy is the document that shows the deal. A phone call, a fire and a policy that comes later show why it matters.",
 height:220,
 parts:{
  head:{kind:"text",size:"l"},p:{kind:"person",tone:"b"},q:{kind:"person",tone:"a"},pL:{kind:"text",size:"m"},qL:{kind:"text",size:"m"},
  deal:{kind:"box",w:150,h:44,tone:"a"},doc:{kind:"box",w:150,h:44,tone:"b"},low:{kind:"text",size:"s"},low2:{kind:"text",size:"s"},
  line:{kind:"box",w:300,h:6,tone:"plain"},d1:{kind:"box",w:4,h:28,tone:"plain"},d2:{kind:"box",w:4,h:28,tone:"plain"},d3:{kind:"box",w:4,h:28,tone:"plain"},
  l1:{kind:"text",size:"s"},l2:{kind:"text",size:"s"},l3:{kind:"text",size:"s"},fire:{kind:"burst"}},
 steps:[
  {say:"The contract is the deal itself. The insurer promises to pay for covered losses, and you pay the premium.",cite:"General insurance principle",
   on:{head:[180,28,"Contract = the deal"],p:[50,92],pL:[50,144,"you"],q:[310,92],qL:[310,144,"insurer"],deal:[180,92,"Contract"],low:[180,186,"a promise to pay, for a premium"]}},
  {say:"The deal doesn't have to be on paper. In the Insurance Act, a contract also includes a binding oral agreement.",cite:"Insurance Act, s. 1",
   on:{head:[180,28,"Spoken can be enough"],p:[50,92],pL:[50,144,"you"],q:[310,92],qL:[310,144,"insurer"],deal:[180,92,"“You're covered”"],low:[180,186,"a binding oral agreement counts"]}},
  {say:"The policy is the document that shows the deal. It sets out the terms and conditions.",cite:"Insurance Act, s. 1, 124 (1)",
   on:{head:[180,28,"Policy = the document"],p:[50,92],pL:[50,144,"you"],q:[310,92],qL:[310,144,"insurer"],deal:[180,74,"Contract"],doc:[180,124,"Policy"],low:[180,186,"it shows the deal and its terms"]}},
  {say:"Example. Monday: a broker who may start cover for the insurer tells Nadia by phone that her house is insured. Wednesday: a fire. Friday: the policy comes. The contract was there from Monday.",cite:"Our example; Insurance Act, s. 1",
   on:{head:[180,28,"Nadia's week"],line:[180,120],d1:[50,120],d2:[180,120],d3:[310,120],l1:[50,152,"Monday"],l2:[180,152,"Wednesday"],l3:[310,152,"Friday"],deal:[84,76,"Contract"],fire:[180,120],doc:[276,76,"Policy"],low:[180,190,"the fire came after the contract"]}},
  {say:"To tell them apart, ask: is it the deal, or the proof of the deal? The deal is the contract. The proof is the policy.",cite:"Insurance Act, s. 1",
   on:{head:[180,28,"The deal, or its proof?"],deal:[95,92,"Contract"],doc:[265,92,"Policy"],low:[95,136,"the deal"],low2:[265,136,"the proof"]}}],
 quiz:{
  q:"Ravi can't find his home policy. He asks his broker: “Is my insurance gone too?” What is the best answer?",
  o:["Yes, without the paper there is no contract","No, the contract is still there without the paper","Yes, until he signs a new application","No, but only for the next 30 days"],a:1,
  why:{0:"The paper shows the contract. Losing it doesn't end the deal.",2:"No new application is needed to replace a lost document.",3:"Losing the document starts no time limit."},
  yes:"Right: he lost the proof, not the deal.",no:"Not yet. Try again, or look at the steps.",
  steps:["The contract is the deal. The policy is the document that shows it (s. 1).","Ravi lost the document. The deal hasn't changed.","His broker can ask the insurer for a copy."]},
 note:"In the Act, the word “contract” also covers the papers that show it, such as the policy or a renewal receipt (s. 1).",
 source:{t:"Insurance Act (Ontario), sections 1 and 124",u:"https://www.ontario.ca/laws/statute/90i08"}},
{id:"waiver-estoppel",d:"gen",manual:true,
 title:"Waiver or estoppel?",
 sub:"Insurance Act, s. 131",
 asks:{d:["gen"],re:/\bestoppel\b|\bwaiver\b(?! of)/i},
 about:"Two ways an insurer loses the right to hold you to a policy rule: it says so in writing, or it acts as if the rule is off and you rely on that. One shop, one alarm rule, both ways.",
 height:220,
 parts:{
  head:{kind:"text",size:"l"},rule:{kind:"box",w:220,h:40,tone:"plain"},
  w:{kind:"box",w:156,h:44,tone:"a"},e:{kind:"box",w:156,h:44,tone:"b"},wL:{kind:"text",size:"s"},eL:{kind:"text",size:"s"},
  p:{kind:"person",tone:"b"},q:{kind:"person",tone:"a"},pL:{kind:"text",size:"m"},qL:{kind:"text",size:"m"},
  say1:{kind:"box",w:170,h:44,tone:"a"},act:{kind:"box",w:170,h:44,tone:"b"},no:{kind:"box",w:236,h:44,tone:"other"},low:{kind:"text",size:"s"}},
 steps:[
  {say:"A policy has rules you must follow. Sam's shop policy says: keep a working alarm. In two cases the insurer can't hold him to that rule.",cite:"Insurance Act, s. 131 (1)",
   on:{head:[180,28,"A rule in the policy"],rule:[180,84,"Keep a working alarm"],w:[95,146,"Waiver"],e:[265,146,"Estoppel"],low:[180,194,"two ways the rule can fall away"]}},
  {say:"Waiver: the insurer tells Sam in writing that he doesn't have to follow the rule, or only part of it.",cite:"Insurance Act, s. 131 (1)(a)",
   on:{head:[180,28,"Waiver: in writing"],q:[50,92],qL:[50,144,"insurer"],say1:[180,92,"“No alarm needed”"],p:[310,92],pL:[310,144,"Sam"],low:[180,190,"a letter from the insurer"]}},
  {say:"Estoppel starts without a letter. The insurer acts in a way that makes Sam reasonably believe the rule is off. Example: its inspector sees no alarm and says that is fine.",cite:"Insurance Act, s. 131 (1)(b)",
   on:{head:[180,28,"Estoppel: no letter"],q:[50,92],qL:[50,144,"insurer"],say1:[180,92,"“That's fine”"],p:[310,92],pL:[310,144,"Sam"],low:[180,190,"it acts as if the rule is off"]}},
  {say:"Sam relies on that and doesn't buy an alarm. Then thieves come. He would lose by it if the rule came back, so the insurer can't use the rule against him.",cite:"Insurance Act, s. 131 (1)(b)",
   on:{head:[180,28,"Sam relies on it"],p:[50,92],pL:[50,144,"Sam"],act:[200,78,"buys no alarm"],no:[200,132,"insurer can't use the rule"],low:[180,190,"he relied on it, and would lose by it"]}},
  {say:"The trap: after a loss, the insurer looks into the claim or takes part in an appraisal. That alone waives nothing.",cite:"Insurance Act, s. 131 (2)",
   on:{head:[180,28,"Trap: checking a claim"],q:[50,92,null,"other"],qL:[50,144,"insurer"],no:[212,92,"looks into the claim"],low:[180,190,"not a waiver"]}},
  {say:"To tell them apart, ask: is there a written notice from the insurer that excuses you? Yes: waiver. No, but its conduct made you believe the rule is off, and you relied on that: estoppel.",cite:"Insurance Act, s. 131 (1)",
   on:{head:[180,28,"A written notice?"],w:[95,92,"Waiver"],e:[265,92,"Estoppel"],wL:[95,136,"yes: it excuses you"],eL:[265,136,"no: it acted, you relied"]}}],
 quiz:{
  q:"Ana's cottage policy says someone must check the cottage every week in winter. Her insurer writes to her: “Every second week is enough this year.” What is this?",
  o:["Estoppel, because she may rely on it","Waiver, because the insurer wrote it to her","Subrogation, because a right has moved","Nothing, because a policy rule can't be eased"],a:1,
  why:{0:"Estoppel is for when there is no written notice excusing her, but the insurer's conduct makes her believe the rule is off.",2:"Subrogation is about recovering money after a claim is paid.",3:"The insurer can excuse her from all or part of a rule (s. 131 (1)(a))."},
  yes:"Right: it is in writing, so it is a waiver.",no:"Not yet. Try again, or look at the steps.",
  steps:["The rule: a check every week.","The insurer eased part of it, in writing (s. 131 (1)(a)).","In writing means <b>waiver</b>. She must still check every second week."]},
 note:"The Act's heading says “Waiver and estoppel” but doesn't name which paragraph is which. Matching (a) to waiver and (b) to estoppel is our reading.",
 source:{t:"Insurance Act (Ontario), section 131",u:"https://www.ontario.ca/laws/statute/90i08"}},
{id:"assignment-subrogation",d:"gen",manual:true,
 title:"Assignment or subrogation?",
 sub:"Insurance Act, s. 138, 152 and 278",
 asks:{d:["gen"],re:/right was assigned/i},
 about:"Both words mean that a right to get money moves to someone else. In one, you give it away. In the other, the insurer pays you first and the law moves it.",
 height:220,
 parts:{
  head:{kind:"text",size:"l"},p:{kind:"person",tone:"b"},q:{kind:"person",tone:"a"},r:{kind:"person",tone:"other"},
  pL:{kind:"text",size:"s"},qL:{kind:"text",size:"s"},rL:{kind:"text",size:"s"},
  right:{kind:"box",w:92,h:36,tone:"b"},pay:{kind:"box",w:92,h:36,tone:"a"},
  as:{kind:"box",w:156,h:44,tone:"b"},su:{kind:"box",w:156,h:44,tone:"a"},aL:{kind:"text",size:"s"},sL:{kind:"text",size:"s"},low:{kind:"text",size:"s"}},
 steps:[
  {say:"Assignment: you give your right to someone else. Lena borrowed money to pay her premium. She signs over her right to any premium refund to the lender.",cite:"Insurance Act, s. 138 (1)",
   on:{head:[180,28,"Assignment: you give it"],p:[60,120],pL:[60,172,"Lena"],q:[300,120],qL:[300,172,"lender"],right:[92,70,"refund"],low:[180,200,"Lena signs it over"]}},
  {say:"The lender tells the insurer. If the policy is cancelled, the insurer pays the refund to the lender, not to Lena.",cite:"Insurance Act, s. 138 (1)",
   on:{head:[180,28,"The right has moved"],p:[60,120],pL:[60,172,"Lena"],q:[300,120],qL:[300,172,"lender"],right:[268,70,"refund"],low:[180,200,"the lender gets the refund"]}},
  {say:"Subrogation: the insurer pays first. A careless neighbour starts a fire that burns Omar's shed. Omar's insurer pays Omar.",cite:"Insurance Act, s. 152 (1)",
   on:{head:[180,28,"Subrogation: it pays first"],p:[60,120],pL:[60,172,"Omar"],q:[180,120],qL:[180,172,"his insurer"],r:[300,120],rL:[300,172,"neighbour"],pay:[60,70,"paid"],low:[180,200,"Omar's claim is paid"]}},
  {say:"Now the insurer has Omar's right to get the money back from the neighbour. The law moves that right. Omar signs nothing.",cite:"Insurance Act, s. 152 (1); cars: s. 278 (1)",
   on:{head:[180,28,"The law moves the right"],p:[60,120],pL:[60,172,"Omar"],q:[180,120],qL:[180,172,"his insurer"],r:[300,120],rL:[300,172,"neighbour"],pay:[60,70,"paid"],right:[190,70,"his right"],low:[180,200,"the insurer goes after the neighbour"]}},
  {say:"To tell them apart, ask: who moved the right? You gave it away: assignment. The insurer paid you, and the law moved it: subrogation.",cite:"Insurance Act, s. 138 (1), 152 (1)",
   on:{head:[180,28,"Who moved the right?"],as:[95,92,"Assignment"],su:[265,92,"Subrogation"],aL:[95,136,"you gave it"],sL:[265,136,"the insurer paid you"]}}],
 quiz:{
  q:"A careless painter burns part of Mei's house. Her insurer pays her, then claims the money back from the painter. Mei signed nothing. What is this?",
  o:["Assignment","Contribution","Subrogation","Waiver"],a:2,
  why:{0:"In an assignment Mei would give her right away herself.",1:"Contribution is two policies splitting one loss.",3:"A waiver excuses someone from a rule."},
  yes:"Right: the insurer paid, so it took over her right.",no:"Not yet. Try again, or look at the steps.",
  steps:["The insurer paid Mei's claim.","Once it pays, or accepts that it must pay, the law gives it her right against the painter (s. 152 (1)).","She gave nothing away herself, so this is <b>subrogation</b>."]},
 note:"The right moves once the insurer pays, or accepts that it must pay. Section 152 is about fire insurance; section 278 says the same for car insurance.",
 source:{t:"Insurance Act (Ontario), sections 138, 152 and 278",u:"https://www.ontario.ca/laws/statute/90i08"}},
{id:"who-needs-licence",d:"gen",manual:true,
 title:"Who needs which licence?",
 sub:"RIB Act, s. 2 (1) and (2)",
 about:"A broker registers with RIBO. An insurance agent or adjuster who works within their own licence doesn't. Office staff who do only clerical work don't. The job decides, not the desk.",
 height:220,
 parts:{
  head:{kind:"text",size:"l"},p:{kind:"person",tone:"a"},q:{kind:"person",tone:"other"},pL:{kind:"text",size:"m"},qL:{kind:"text",size:"m"},pS:{kind:"text",size:"s"},qS:{kind:"text",size:"s"},
  yes:{kind:"box",w:156,h:44,tone:"a"},no:{kind:"box",w:156,h:44,tone:"other"},no2:{kind:"box",w:156,h:44,tone:"other"},yes2:{kind:"box",w:156,h:44,tone:"a"}},
 steps:[
  {say:"A broker works for the client and can place insurance with many insurers. A broker must be registered with RIBO.",cite:"RIB Act, s. 2 (1)",
   on:{head:[180,28,"Broker"],p:[180,90],pL:[180,142,"for the client"],yes:[180,184,"RIBO"]}},
  {say:"An agent works for an insurer and is licensed under the Insurance Act. Working within that licence, an agent doesn't register with RIBO.",cite:"RIB Act, s. 2 (2)(b)",
   on:{head:[180,28,"Broker or agent?"],p:[95,90],pL:[95,142,"Broker"],yes:[95,184,"RIBO"],q:[265,90],qL:[265,142,"Agent"],no:[265,184,"agent licence"]}},
  {say:"An adjuster looks into claims. A licensed adjuster, working within that licence, doesn't register with RIBO either.",cite:"RIB Act, s. 2 (2)(c)",
   on:{head:[180,28,"Agent and adjuster"],p:[95,90,null,"other"],pL:[95,142,"Agent"],no2:[95,184,"agent licence"],q:[265,90],qL:[265,142,"Adjuster"],no:[265,184,"adjuster licence"]}},
  {say:"Someone in a broker's office who only files papers and books meetings doesn't register. The day they start to sell or arrange insurance, they must.",cite:"RIB Act, s. 2 (1), (2)(f)",
   on:{head:[180,28,"Office staff"],p:[95,90,null,"other"],pL:[95,142,"only files papers"],no2:[95,184,"no licence"],q:[265,90,null,"a"],qL:[265,142,"starts to sell"],yes2:[265,184,"RIBO"]}},
  {say:"Remember: ask what the person does. Broker work needs RIBO. Agent or adjuster work needs that other licence.",cite:"RIB Act, s. 2 (1), (2)",
   on:{head:[180,28,"The job decides"],pL:[95,80,"broker work"],yes:[95,120,"RIBO"],qL:[265,80,"agent, adjuster"],no:[265,120,"own licence"],qS:[180,176,"only office work: none"]}}],
 quiz:{
  q:"Omar is licensed as an agent under the Insurance Act. He sells home insurance for his one insurer, within that licence. Must he register with RIBO?",
  o:["Yes, anyone who sells insurance must","No, he works within his agent licence","Yes, because he sells home insurance","No, because he has only one insurer to deal with"],a:1,
  why:{0:"Not anyone: the Act leaves out an agent who works within the agent licence, s. 2 (2)(b).",2:"The kind of policy doesn't matter here. His licence does.",3:"One insurer is not the reason. Without his agent licence he couldn't rely on this rule."},
  yes:"Right: his own licence covers it.",no:"Not yet. Try again, or look at the steps.",
  steps:["The rule: no one acts as an insurance broker without registering (s. 2 (1)).","The exception: a licensed agent, within the licence (s. 2 (2)(b)).","Omar is licensed and stays within his licence, so he doesn't register with RIBO."]},
 noteShort:"The Act has more exceptions, such as lawyers, accountants and actuaries in their own profession.",
 note:"The Act has more exceptions, such as lawyers, accountants and actuaries in their own profession, and brokers who deal only in reinsurance (s. 2 (2)). The Laws page shows them all.",
 source:{t:"Registered Insurance Brokers Act, R.S.O. 1990, c. R.19 (e-Laws), section 2",
  u:"https://www.ontario.ca/laws/statute/90r19"}},
{id:"two-letter-lists",d:"com",manual:true,
 title:"Coverage A, B, C, D: home or business?",
 sub:"Home policy letters and CGL letters are two separate lists",
 about:"The same letter means one thing in a home policy and another in a business liability policy (CGL). Ask first: home or business?",
 height:226,cite:"general insurance principle, not in the exam book",
 parts:{
  head:{kind:"text",size:"l"},hT:{kind:"text",size:"m",tone:"a"},bT:{kind:"text",size:"m",tone:"b"},
  h1:{kind:"box",w:164,h:46,tone:"a"},b1:{kind:"box",w:164,h:46,tone:"b"},h2:{kind:"text",size:"s"},b2:{kind:"text",size:"s"},
  e1:{kind:"box",w:164,h:32,tone:"a"},e2:{kind:"box",w:164,h:32,tone:"a"},e3:{kind:"box",w:164,h:32,tone:"a"},e4:{kind:"box",w:164,h:32,tone:"a"},
  n1:{kind:"text",size:"s"},low:{kind:"text",size:"s"}},
 steps:[
  {say:"Coverage A. In a home policy it is the house. In a business liability policy, a CGL, it is injury or damage to other people.",
   on:{head:[180,28,"Coverage A"],hT:[93,78,"Home"],bT:[267,78,"Business (CGL)"],h1:[93,122,"the house"],b1:[267,122,"injury, damage"],b2:[267,166,"to other people"]}},
  {say:"Coverage B. Home: separate buildings, such as a detached garage. Business: personal and advertising injury, such as libel or false arrest.",
   on:{head:[180,28,"Coverage B"],hT:[93,78,"Home"],bT:[267,78,"Business (CGL)"],h1:[93,122,"detached garage"],h2:[93,166,"other buildings"],b1:[267,122,"libel, false arrest"],b2:[267,166,"personal, advertising"]}},
  {say:"Coverage C. Home: your belongings. Business: medical payments, small bills paid whoever is at fault.",
   on:{head:[180,28,"Coverage C"],hT:[93,78,"Home"],bT:[267,78,"Business (CGL)"],h1:[93,122,"your belongings"],b1:[267,122,"medical payments"],b2:[267,166,"whoever is at fault"]}},
  {say:"Coverage D. Home: extra living costs while you can't live there. Business: damage to the place the business rents, called tenants' legal liability.",
   on:{head:[180,28,"Coverage D"],hT:[93,78,"Home"],bT:[267,78,"Business (CGL)"],h1:[93,122,"extra living costs"],h2:[93,166,"a hotel, for example"],b1:[267,122,"the rented place"],b2:[267,166,"tenants' legal liability"]}},
  {say:"The home list goes on: E is legal liability, F medical payments to others, G damage to others' property, H people you employ at home. The business list stops at D.",
   on:{head:[180,28,"Only home: E to H"],e1:[93,76,"E: liability"],e2:[93,114,"F: medical"],e3:[93,152,"G: others' things"],e4:[93,190,"H: home staff"],bT:[267,78,"Business (CGL)"],n1:[267,118,"stops at D"]}},
  {say:"Remember: injury or damage to other people is letter E at home, and letter A in a business policy.",
   on:{head:[180,28,"You hurt someone"],hT:[93,78,"Home"],bT:[267,78,"Business (CGL)"],h1:[93,122,"E"],b1:[267,122,"A"],low:[180,184,"first ask: home or business?"]}}],
 quiz:{
  q:"A customer slips in a shop and is hurt. The shop is legally responsible. Which letter of the shop's CGL answers?",
  o:["Coverage A","Coverage C","Coverage D","Coverage E"],a:0,
  why:{1:"C is medical payments: small bills, whoever is at fault. A legal claim for injury is A.",2:"D is for damage to the place the business rents.",3:"E is the home policy's letter for liability. A CGL stops at D."},
  yes:"Right: Coverage A.",no:"Not yet. Try again, or look at the steps.",
  steps:["A shop is a business, so use the business list.","Injury to other people, with legal responsibility: Coverage A.","E is the same idea, but in a home policy."]},
 note:"The home letters are the usual ones in Canadian home policies. The business letters are from the standard IBC form. An insurer can use its own: read the wording.",
 source:{t:"general insurance principle (not in RIBO's exam book)"}}
];

(function(){
const NS="http://www.w3.org/2000/svg",V=window.riboVoice||null;
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
/* a small plain-words pop-up for any [data-pw] item (the OAP 1 map first; other explainers can use it). Fixed, so the page never moves;
   below the item, or above it when there's no room, never over it; always inside the screen. show(x, pin): pinned by a tap or click. */
function oapPop(){let el=document.getElementById("pwpop");
 if(!el){el=document.createElement("div");el.id="pwpop";el.className="pwpop";el.setAttribute("role","tooltip");el.hidden=true;document.body.appendChild(el);
  const hide=()=>{if(el._for)el._for.removeAttribute("aria-describedby");el.hidden=true;el._for=null;el._pin=false};
  el._place=()=>{const x=el._for;if(!x)return;const r=x.getBoundingClientRect(),m=8;if(r.bottom<0||r.top>innerHeight){hide();return}
   const w=Math.min(320,innerWidth-2*m);el.style.width=w+"px";const h=el.offsetHeight;
   let top=r.bottom+6;if(top+h>innerHeight-m)top=r.top-6-h>=m?r.top-6-h:Math.max(m,innerHeight-m-h);
   el.style.left=Math.min(Math.max(m,r.left),innerWidth-m-w)+"px";el.style.top=top+"px"};
  el._hide=hide;addEventListener("scroll",()=>{if(!el.hidden)el._place()},{passive:true,capture:true});addEventListener("resize",hide);
  document.addEventListener("pointerdown",e=>{if(el.hidden||!e.target.closest)return;if(e.target.closest("#pwpop")||(el._for&&el._for.contains(e.target)))return;hide()},true);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!el.hidden)hide()})}
 const show=(x,pin)=>{if(!x||!x.dataset.pw)return;if(el._for&&el._for!==x)el._for.removeAttribute("aria-describedby");
  el.textContent=x.dataset.pw;el._for=x;el._pin=!!pin;el.hidden=false;x.setAttribute("aria-describedby","pwpop");el._place()};
 return {show,hide:x=>{if(!el.hidden&&el._for===x&&!el._pin)el._hide()},toggle:x=>{if(!el.hidden&&el._for===x&&el._pin)el._hide();else show(x,true)},el}}
const byId=id=>EXPLAINERS.find(x=>x.id===id);
const players=[];

/* ---------- picture: parts that move from step to step ---------- */
function shape(p){
  if(p.kind==="car")return '<rect class="xf" x="-38" y="-12" width="76" height="17" rx="6"/><path class="xf" d="M-24 -10 L-16 -26 H12 L24 -10 Z"/><circle class="xw" cx="-21" cy="6" r="7.5"/><circle class="xw" cx="21" cy="6" r="7.5"/>'+(p.lamp?'<rect class="xlamp" x="33" y="-9" width="6" height="6" rx="1.5"/><rect class="xtail" x="-39" y="-9" width="4" height="6" rx="1"/>':"");
  if(p.kind==="road"){let d="";for(let i=1;i<(p.lanes||1);i++){const y=-p.h/2+p.h*i/p.lanes;d+=`<line class="xlane" x1="${-p.w/2}" y1="${y}" x2="${p.w/2}" y2="${y}"/>`}
    return `<rect class="xroad" x="${-p.w/2}" y="${-p.h/2}" width="${p.w}" height="${p.h}"/>${d}`}
  if(p.kind==="box")return `<rect class="xf" x="${-p.w/2}" y="${-p.h/2}" width="${p.w}" height="${p.h}" rx="5"/><text class="xbt" text-anchor="middle" dy=".35em"></text>`;
  if(p.kind==="brace")return `<path class="xbr" d="M${-p.w/2} -6 V4 H${p.w/2} V-6"/>`;
  if(p.kind==="person")return '<circle class="xf" cx="0" cy="-12" r="10"/><path class="xf" d="M-18 24 V14 a12 12 0 0 1 12 -12 H6 a12 12 0 0 1 12 12 V24 Z"/>';
  if(p.kind==="burst")return '<path class="xh" d="M0 -13 L3.5 -4.5 L12 -7 L6.5 0 L12 7 L3.5 4.5 L0 13 L-3.5 4.5 L-12 7 L-6.5 0 L-12 -7 L-3.5 -4.5 Z"/>';
  return `<text class="xt x${p.size||"s"}" text-anchor="middle"></text>`}
function picture(parts,height){
  const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 360 "+height);svg.setAttribute("aria-hidden","true");svg.setAttribute("class","xsvg");
  const els={};Object.entries(parts).forEach(([id,p])=>{const g=document.createElementNS(NS,"g");g.innerHTML=shape(p);svg.appendChild(g);els[id]=g});
  return {svg,show(on){
    // a part that comes into view is put in its place first and only fades in; one that stays on slides there
    let fresh=false;Object.keys(parts).forEach(id=>{const s=on[id],g=els[id];if(s&&!g.matches(".xp:not(.off)")){g.setAttribute("class","xp off");g.style.transform=`translate(${s[0]}px,${s[1]}px)`+(s[4]?` rotate(${s[4]}deg)`:"");fresh=true}});
    if(fresh)svg.getBoundingClientRect();
    Object.entries(parts).forEach(([id,p])=>{const g=els[id],s=on[id];
    g.setAttribute("class","xp t-"+((s&&s[3])||g.dataset.tone||p.tone||"plain")+(s?"":" off"));if(!s)return;
    if(s[3])g.dataset.tone=s[3];g.style.transform=`translate(${s[0]}px,${s[1]}px)`+(s[4]?` rotate(${s[4]}deg)`:"");
    const t=g.querySelector("text");if(t&&s[2]!=null)t.textContent=s[2]})}}}

/* ---------- "try it yourself" parts: tool.type picks one ---------- */
const money=v=>"$"+Math.round(v).toLocaleString("en-CA");
const TOOLS={
 // One zoomable picture of the whole policy. Tap a part to zoom to it; pinch, drag, trackpad pinch or + / − also work. The panel below repeats the part in plain text.
 oapmap(box,t){
  /* oapPop (below, shared): one small fixed pop-up for [data-pw] items */
  /* a small scene per part, drawn in a 420 x 100 box and scaled into the tile */
  const car=(x,y,c)=>`<g transform="translate(${x} ${y})"><rect x="-34" y="-12" width="68" height="20" rx="7" class="${c}"/><path d="M-22 -12L-13 -28H13L22 -12Z" class="${c}"/><circle cx="-19" cy="9" r="7" class="pw"/><circle cx="19" cy="9" r="7" class="pw"/></g>`;
  const man=(x,y,c)=>`<g transform="translate(${x} ${y})"><circle cx="0" cy="-26" r="9" class="${c}"/><path d="M-15 12V-4a10 10 0 0 1 10-10H5a10 10 0 0 1 10 10V12Z" class="${c}"/></g>`;
  const arr=(x1,x2,y)=>`<path d="M${x1} ${y}H${x2}M${x2-12} ${y-9}L${x2} ${y}L${x2-12} ${y+9}" class="pa"/>`;
  const bst=(x,y)=>`<path transform="translate(${x} ${y})" d="M0 -16L4 -6L15 -9L8 0L15 9L4 6L0 16L-4 6L-15 9L-8 0L-15 -9L-4 -6Z" class="pb"/>`;
  const txt=(x,y,t,c)=>`<text x="${x}" y="${y}" text-anchor="middle" class="pt ${c||""}">${t}</text>`;
  const fire=(x,y)=>`<path transform="translate(${x} ${y})" d="M0 -30Q14 -12 11 2Q9 14 0 14Q-10 14 -11 2Q-12 -8 -4 -14Q-4 -4 1 -3Q5 -12 0 -30Z" class="pb"/>`;
  const tree=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-4" y="-6" width="8" height="22" class="pw"/><circle cx="0" cy="-22" r="18" class="pg"/></g>`;
  const pole=(x,y)=>`<rect x="${x-4}" y="${y-44}" width="8" height="56" rx="3" class="pw"/>`;
  const S=(body)=>(x,y,w,h)=>{const k=Math.min(w/420,h/100),ox=x+(w-420*k)/2;return `<g class="ompic" transform="translate(${ox} ${y}) scale(${k})" aria-hidden="true">${body}</g>`};
  const PICS={
   liab:S(car(60,62,"py")+bst(118,50)+arr(140,220,52)+car(290,62,"po")+man(375,66,"po")+txt(290,96,"their car","pts")+txt(375,96,"them","pts")+txt(60,96,"you","pts")),
   ab:S(man(150,70,"py")+`<rect x="196" y="18" width="40" height="40" rx="8" class="pg"/><path d="M216 26V50M204 38H228" class="pa"/>`+car(320,64,"po")+bst(270,52)+txt(150,98,"you, hurt","pts")),
   unins:S(car(70,62,"po")+txt(70,24,"no insurance?","pts")+arr(120,190,52)+bst(212,50)+car(270,62,"py")+man(370,66,"py")+txt(320,96,"you","pts")),
   dcpd:S(car(90,62,"py")+bst(140,46)+`<rect x="270" y="24" width="120" height="48" rx="10" class="pg"/>`+txt(330,55,"your insurer","ptb")+`<path d="M262 48H172M184 39L172 48L184 57" class="pa"/>`+txt(90,96,"your car","pts")),
   sp:S(car(150,62,"py")+fire(250,60)+`<path d="M320 14L300 50H318L306 86" class="pa"/>`),
   comp:S(car(150,62,"py")+tree(250,66)+`<g class="pa">${[0,1,2,3,4].map(i=>`<path d="M${300+i*18} ${12+(i%2)*14}v10"/>`).join("")}</g>`),
   col:S(car(170,62,"py")+bst(222,46)+pole(250,70)+`<path d="M60 52H120" class="pa"/>`),
   ap:S(car(130,62,"py")+bst(182,46)+pole(208,70)+fire(290,60)+tree(360,66))};
  const PL=t.plain||{},PK=(id,ki)=>((PL[id]||{}).k||[])[ki]||"",PW=(id,ref)=>{const o=PL[id];if(!o||!ref)return"";return ((ref[0]==="e"?o.e:o.l)||[])[+ref.slice(1)]||""};
  const P=t.parts,W=1000,H=Math.max(...P.map(p=>p.r[1]+p.r[3]))+20,byP=id=>P.find(p=>p.id===id),esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const wrap=(s,n)=>{const out=[];let l="";s.split(" ").forEach(w=>{if(l&&(l+" "+w).length>n){out.push(l);l=w}else l=l?l+" "+w:w});if(l)out.push(l);return out};
  const d=document.createElement("div");d.className="xtool omap";
  let svg=`<svg viewBox="0 0 ${W} ${H}" class="omsvg" role="group" aria-label="Map of OAP 1. Choose a part to zoom in."><text x="500" y="62" text-anchor="middle" class="omtitle">OAP 1: your whole auto policy</text>`;
  P.forEach(p=>{const [x,y,w,h]=p.r,sub=!!p.in,hf=sub?22:34,of=sub?17:24,cf=sub?15:21,ch=sub?28:40,n=Math.floor((w-(sub?28:48))/(of*.5));
   let g=`<g class="ompart t-${p.tone}${sub?" sub":""}" data-part="${p.id}" tabindex="0" role="button" aria-label="${esc(p.t)}, ${esc(p.s)}: ${esc(p.one)}"><rect class="omtile" x="${x}" y="${y}" width="${w}" height="${h}" rx="${sub?14:20}"/>`;
   const px=x+(sub?14:24);let yy=y+(sub?38:52);
   wrap(p.t,Math.floor((w-(sub?28:48))/(hf*.6))).forEach((l,i)=>{if(i)yy+=hf*1.1;g+=`<text x="${px}" y="${yy}" class="omh" font-size="${hf}">${esc(l)}</text>`});
   if(!sub)g+=`<text x="${x+w-20}" y="${y+h-16}" text-anchor="end" class="oms">${esc(p.s)}</text>`;
   yy+=sub?10:14;wrap(p.one,n).forEach(l=>{yy+=of*1.25;g+=`<text x="${px}" y="${yy}" class="omo" font-size="${of}">${esc(l)}</text>`});
   if(p.bar){yy+=22;const bw=w-48,f=.25;g+=`<text x="${px}" y="${yy+6}" class="omo" font-size="20">Example: you are 25% at fault</text>`;yy+=18;
    g+=`<rect x="${px}" y="${yy}" width="${bw*(1-f)}" height="44" rx="8" class="ombar nf"/><rect x="${px+bw*(1-f)}" y="${yy}" width="${bw*f}" height="44" rx="8" class="ombar af"/>
<text x="${px+bw*(1-f)/2}" y="${yy+29}" text-anchor="middle" class="ombt">DCPD 75%</text><text x="${px+bw*(1-f)+bw*f/2}" y="${yy+29}" text-anchor="middle" class="ombt">You 25%</text>`;yy+=44;
    [["nf","DCPD: the 75% not your fault, minus 75% of its deductible"],["af","Collision: your 25%, minus 25% of its deductible"]].forEach(([c,s])=>{wrap(s,40).forEach((l,i)=>{yy+=26;g+=`<text x="${px+(i?0:0)}" y="${yy}" class="omo omk ${c}" font-size="20">${esc(l)}</text>`})})}
   if(PICS[p.id]){const pw=w-(sub?28:48),ph=sub?78:108;g+=PICS[p.id](px,yy+(sub?10:14),pw,ph);yy+=ph+(sub?6:10)}
   let cx=px,cy=yy+(sub?16:20);p.keys.forEach((k,ki)=>{const cw=k.length*cf*.52+(sub?18:26);if(cx+cw>x+w-(sub?14:24)){cx=px;cy+=ch+10}
    const ref=PK(p.id,ki),pw=PW(p.id,ref);   // the chip's line in the list, and its plain words
    g+=`<g class="omc" data-ref="${ref}"${pw?` data-pw="${esc(pw)}"`:""} tabindex="0" role="button" aria-label="${esc(k)}: show its line"><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${ch/2}" class="omchip"/><text x="${cx+cw/2}" y="${cy+ch*.66}" text-anchor="middle" class="omct" font-size="${cf}">${esc(k)}</text></g>`;cx+=cw+10});
   svg+=g+"</g>"});
  svg+="</svg>";
  d.innerHTML=`<button type="button" class="btn ghost omview" aria-pressed="false">Show as one picture</button><div class="omctl"><button type="button" class="btn ghost" data-m="all">Whole policy</button><button type="button" class="btn ghost" data-m="in" aria-label="Zoom in">+</button><button type="button" class="btn ghost" data-m="out" aria-label="Zoom out">−</button></div>
<div class="omwrap">${svg}</div>
<div class="omjump" aria-label="Go to a part">${P.map(p=>`<button type="button" class="omj" data-j="${p.id}">${esc(p.t.replace(/^[A-D]\. /,""))}</button>`).join("")}</div>
<div class="omlist" aria-label="OAP 1, part by part">${P.map(p=>`<button type="button" class="omli t-${p.tone}${p.in?" sub":""}" data-l="${p.id}" aria-expanded="false"><span class="omlh"><b>${esc(p.t)}</b><span class="xsec">${esc(p.s||"")}</span></span><span class="omlo">${esc(p.one)}</span><span class="omlk">${p.keys.map(k=>`<i>${esc(k)}</i>`).join("")}</span></button>`).join("")}</div>
<div class="ompanel" aria-live="polite"></div>`;
  const s=d.querySelector("svg"),panel=d.querySelector(".ompanel");let vb={x:0,y:0,w:W,h:H},anim=0,cur=null;
  const asp=()=>s.clientHeight/s.clientWidth||H/W;
  const fit=([x,y,w,h],pad)=>{x-=pad;y-=pad;w+=2*pad;h+=2*pad;const A=asp();if(h/w<A){const nh=w*A;y-=(nh-h)/2;h=nh}else{const nw=h/A;x-=(nw-w)/2;w=nw}return{x,y,w,h}};
  const set=v=>{vb=v;s.setAttribute("viewBox",`${v.x} ${v.y} ${v.w} ${v.h}`);d.classList.toggle("zoomed",v.w<fit([0,0,W,H],0).w*.98)};
  function go(to){cancelAnimationFrame(anim);if(reducedMotion.matches){set(to);return}const from={...vb},t0=performance.now();
   const step=n=>{const k=Math.min(1,(n-t0)/450),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;set({x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e,w:from.w+(to.w-from.w)*e,h:from.h+(to.h-from.h)*e});if(k<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
  function show(p){cur=p;d.querySelectorAll(".ompart").forEach(g=>g.classList.toggle("on",!!p&&g.dataset.part===p.id));
   d.querySelectorAll(".omj").forEach(b=>b.setAttribute("aria-pressed",String(!!p&&b.dataset.j===p.id)));
   if(!p){panel.innerHTML=`<p class="xhint">Tap a part of the picture, or a name above, to zoom in. Pinch or use + and − to zoom; drag to move around.</p>`;return}
   const par=p.in?byP(p.in):null,li=(id,c)=>(a,i)=>{const ref=c+i,pw=PW(id,ref);return `<li${id===p.id?` data-ref="${ref}"`:""}${pw?` data-pw="${esc(pw)}" tabindex="0"`:""}>${esc(a[0])} <span class="xsec">${esc(a[1])}</span></li>`};
   panel.innerHTML=`<h4>${esc(p.t)} <span class="xsec">${esc(p.s)}</span></h4><ul>${p.lines.map(li(p.id,"l")).join("")}</ul>${par?`<p class="ompar">${esc(par.t)} (${esc(par.s)}):</p><ul>${par.lines.map(li(par.id,"l")).join("")}</ul>`:""}${p.ex?`<div class="omex"><b>Examples from the policy</b><ul>${p.ex.map(li(p.id,"e")).join("")}</ul></div>`:""}${(p.go||(par&&par.go)||[]).length?`<div class="omgo">${(p.go||par.go).map(id=>{const x=byId(id);return x?`<button type="button" class="btn ghost" data-open-explainer="${id}">Step by step: ${esc(x.title)}</button>`:""}).join("")}</div>`:""}${readerLink(p.s)}${window.riboVoice&&riboVoice.read?'<p class="omread" data-noabbr><button type="button" class="btn ghost" data-readpart>▶ Read this part to me</button></p>':""}`}
  /* read-aloud for one part, in the order of the picture: its name and one-line summary, the key points, each line, then the examples */
  const partSteps=p=>{const h=()=>panel.querySelector("h4"),at=r=>()=>panel.querySelector(`li[data-ref="${r}"]`)||panel.querySelector("h4"),sec=x=>x?(/^\d/.test(x)?". Section ":". ")+x+".":"";
   return [{el:h,text:`${p.t}, ${p.s||""}. ${p.one||""}.`.replace(", .",".")},...(p.keys||[]).map(k=>({el:h,text:k})),
    ...p.lines.map((a,i)=>({el:at("l"+i),text:a[0].replace(/[. ]+$/,"")+sec(a[1]),clips:[a[0]]})),...(p.ex||[]).map((a,i)=>({el:at("e"+i),text:"Example. "+a[0].replace(/[. ]+$/,"")+sec(a[1]),clips:[a[0]]}))]};
  panel.addEventListener("click",e=>{if(e.target.closest("[data-readpart]")&&cur&&window.riboVoice&&riboVoice.read)riboVoice.read(partSteps(cur))});
  /* on the OAP 1 map only: jump to the same section in the OAP 1 reader on the Laws page */
  function readerLink(sec){if(!d.closest('[data-explainer="oap-map"],[data-xid="oap-map"]')||!window.LAWS||!LAWS.items.oap)return"";const m=String(sec||"").match(/(\d+(?:\.\d+)*)/);if(!m)return"";
    const parts=m[1].split("."),at=parts.map((x,i)=>"lw-oap-"+parts.slice(0,parts.length-i).join("-")).join("|");
    return `<p class="omread" data-noabbr><a href="#laws" data-open-law="oap" data-at="${at}">Read section ${esc(m[1])} in the OAP 1 reader</a></p>`}
  const zoomTo=id=>{if(cur&&cur.id===id&&d.classList.contains("zoomed")){whole();return}   // the part already zoomed, tapped again: back to the whole policy, the same smooth zoom
   const p=byP(id);go(clamp(fit(p.r,p.in?14:20)));show(p)};
  const whole=()=>{go(fit([0,0,W,H],0));show(null)};
  function zoomBy(k,cx,cy){const full=fit([0,0,W,H],0),nw=Math.max(170,Math.min(full.w,vb.w*k)),r=nw/vb.w;if(cx==null){cx=vb.x+vb.w/2;cy=vb.y+vb.h/2}
   set(clamp({x:cx-(cx-vb.x)*r,y:cy-(cy-vb.y)*r,w:nw,h:vb.h*r}))}
  function clamp(v){const full=fit([0,0,W,H],0);if(v.w>=full.w)return full;v.x=Math.min(Math.max(v.x,full.x),full.x+full.w-v.w);v.y=Math.min(Math.max(v.y,full.y),full.y+full.h-v.h);return v}
  d.querySelector(".omctl").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;cancelAnimationFrame(anim);const m=b.dataset.m;if(m==="all")whole();else zoomBy(m==="in"?.6:1/.6)};
  /* phones: the poster reads as a list of tiles; a tap opens that part's details right under it */
  const list=d.querySelector(".omlist"),vt=d.querySelector(".omview"),unexp=()=>list.querySelectorAll("[data-l]").forEach(x=>x.setAttribute("aria-expanded","false"));
  list.onclick=e=>{const b=e.target.closest("[data-l]");if(!b)return;const p=byP(b.dataset.l);
    if(cur===p&&b.nextElementSibling===panel){d.appendChild(panel);show(null);unexp();return}
    unexp();b.setAttribute("aria-expanded","true");b.after(panel);show(p)};
  // task 208: switching between picture and list never leaves the picture zoomed
  vt.onclick=()=>{if(d.classList.contains("zoomed"))whole();const pic=d.classList.toggle("pic");vt.setAttribute("aria-pressed",String(pic));vt.textContent=pic?"Show as a list":"Show as one picture";d.appendChild(panel);unexp();show(null)};
  addEventListener("resize",()=>{if(innerWidth>640&&panel.parentNode===list){d.appendChild(panel);unexp()}});
  d.querySelector(".omjump").onclick=e=>{const b=e.target.closest("[data-j]");if(b)zoomTo(b.dataset.j)};
  s.addEventListener("keydown",e=>{const k=e.target.closest(".omc"),g=e.target.closest(".ompart");if((k||g)&&(e.key==="Enter"||e.key===" ")){e.preventDefault();pick(g,k)}else if(e.key==="Escape")whole()});
  /* Dec 17 request: zoomed in, a chip lights up its line in the list (with its plain words); anywhere else on the card zooms back out */
  function pick(g,k){const z=d.classList.contains("zoomed");
   if(!g){if(z)whole();return}
   if(z&&cur&&cur.id===g.dataset.part){if(k)hilite(k.dataset.ref,k);else whole();return}
   zoomTo(g.dataset.part);if(k)hilite(k.dataset.ref)}
  function hilite(ref,from){panel.querySelectorAll("li.hl").forEach(x=>x.classList.remove("hl"));const l=ref&&panel.querySelector(`li[data-ref="${ref}"]`);if(!l)return;
   l.classList.add("hl");const r=l.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)l.scrollIntoView({block:"nearest",behavior:reducedMotion.matches?"auto":"smooth"});
   setTimeout(()=>POP.show(l,true),r.top<0||r.bottom>innerHeight?380:0)}
  // touch, pen and mouse: tap = zoom to the part; one finger drags when zoomed; two fingers pinch
  const pts=new Map();let moved=0,pinch=null;
  const toSvg=(cx,cy)=>{const b=s.getBoundingClientRect();return{x:vb.x+(cx-b.left)*vb.w/b.width,y:vb.y+(cy-b.top)*vb.h/b.height}};
  s.addEventListener("pointerdown",e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}});
  s.addEventListener("pointermove",e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);
   if(pts.size===2&&pinch){p.x=e.clientX;p.y=e.clientY;const [a,b]=[...pts.values()],nd=Math.hypot(a.x-b.x,a.y-b.y);if(nd>0){cancelAnimationFrame(anim);const m=toSvg((a.x+b.x)/2,(a.y+b.y)/2);zoomBy(pinch.d/nd,m.x,m.y);pinch.d=nd}return}
   if(pts.size===1&&(d.classList.contains("zoomed"))&&(e.pointerType!=="mouse"||e.buttons===1)){cancelAnimationFrame(anim);if(moved>6)s.setPointerCapture?.(e.pointerId);const b=s.getBoundingClientRect();set(clamp({...vb,x:vb.x-dx*vb.w/b.width,y:vb.y-dy*vb.h/b.height}))}
   p.x=e.clientX;p.y=e.clientY});
  const end=e=>{const was=pts.size;pts.delete(e.pointerId);if(pts.size<2)pinch=null;
   if(e.type==="pointerup"&&was===1&&moved<8&&e.target.closest)pick(e.target.closest(".ompart"),e.target.closest(".omc"))};
  s.addEventListener("pointerup",end);s.addEventListener("pointercancel",end);
  // task 208: zoomed in, a tap or click anywhere outside the picture and its own controls, list and pop-ups zooms back out
  document.addEventListener("click",e=>{if(!d.isConnected||!d.classList.contains("zoomed"))return;const t=e.target;
   if(!t||!t.closest||s.contains(t)||t.closest(".omctl,.omjump,.ompanel,.omview,.pwpop,#side,dialog"))return;whole()});
  s.addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();cancelAnimationFrame(anim);const m=toSvg(e.clientX,e.clientY);zoomBy(Math.exp(e.deltaY*.01),m.x,m.y)},{passive:false});
  const POP=oapPop();d.addEventListener("pointerover",e=>{const x=e.target.closest&&e.target.closest("[data-pw]");if(x&&e.pointerType==="mouse")POP.show(x)});
  d.addEventListener("pointerout",e=>{const x=e.target.closest&&e.target.closest("[data-pw]");if(x&&e.pointerType==="mouse"&&!x.contains(e.relatedTarget))POP.hide(x)});
  d.addEventListener("focusin",e=>{const x=e.target.closest("[data-pw]");if(x)POP.show(x)});d.addEventListener("focusout",e=>{const x=e.target.closest("[data-pw]");if(x)POP.hide(x)});
  panel.addEventListener("click",e=>{const x=e.target.closest("li[data-pw]");if(x)POP.toggle(x)});
  box.appendChild(d);set(fit([0,0,W,H],0));show(null);
  addEventListener("resize",()=>{if(!cur)set(fit([0,0,W,H],0))})},
 // 5.5: injuries come first on 95% of the limit, the car on 5%. Only splits the text gives are drawn.
 priority(box,t){
  const d=document.createElement("div");d.className="xtool";
  d.innerHTML=`<h4>Try it: move the amounts</h4><p class="xhint">An identified driver with no insurance caused the accident. The limit is ${money(t.limit)}, as in the book's example.</p>
<label class="xsl"><span>Injuries: <b data-o="inj"></b></span><input type="range" data-i="inj" min="0" max="${t.injMax}" step="5000" value="${t.inj}"></label>
<label class="xsl"><span>Damage to your car: <b data-o="car"></b></span><input type="range" data-i="car" min="0" max="${t.carMax}" step="500" value="${t.car}"></label>
<div class="xbar" aria-hidden="true"><i class="pi"></i><i class="gap"></i><i class="pc"></i></div>
<div class="xout" aria-live="polite"><p class="xpaid"></p><p class="xwhy"></p></div>`;
  const q=s=>d.querySelector(s),I=q('[data-i="inj"]'),C=q('[data-i="car"]');
  function upd(){
   const L=t.limit,sI=L*.95,sC=L*.05,inj=+I.value,car=+C.value,net=Math.min(Math.max(car-t.ded,0),t.cap);
   q('[data-o="inj"]').textContent=money(inj);q('[data-o="car"]').textContent=money(car);I.setAttribute("aria-valuetext",money(inj));C.setAttribute("aria-valuetext",money(car));
   let pI,pC,gap=0,why;
   if(inj+net===0){pI=pC=0;why="No claim to pay yet. Move the amounts."}
   else if(inj+net<=L){pI=inj;pC=net;why=`Together ${money(inj+net)}: not more than the ${money(L)} limit, so both are paid. The 95% / 5% rule matters only when the claims are more than the limit.`}
   else if(inj>=sI&&net>=sC){pI=sI;pC=sC;why=`Together ${money(inj+net)}: more than ${money(L)}. Injuries get their 95%: ${money(sI)}. The car gets its 5%: ${money(sC)}. Just like the book's example.`}
   else if(net<sC){pI=sI;pC=net;gap=L-sI-net;why=`More than the limit. The car needs only ${money(net)} of its 5%, so it is paid. Injuries get at least their 95%: ${money(sI)}. The policy text doesn't say who gets the other ${money(gap)}.`}
   else{pI=inj;pC=sC;gap=L-inj-sC;why=`More than the limit. Injuries need only ${money(inj)} of their 95%, so they are paid. The car gets at least its 5%: ${money(sC)}. The policy text doesn't say who gets the other ${money(gap)}.`}
   const carTxt=car<=t.ded?"no car claim (under the $300 deductible)":`car ${money(car)} − $300 deductible = ${money(car-t.ded)}${car-t.ded>t.cap?", but Section 5 pays at most "+money(t.cap):""}`;
   q(".xpaid").innerHTML=`<b>Injuries: ${money(pI)}${gap&&pI===sI?" or more":""}</b> · <b>Car: ${money(pC)}${gap&&pC===sC?" or more":""}</b><span>Claims: injuries ${money(inj)}, ${carTxt}.</span>`;
   q(".xwhy").textContent=why;
   const w=v=>(100*v/L).toFixed(2)+"%";q(".pi").style.width=w(pI);q(".gap").style.width=w(gap);q(".pc").style.width=w(pC)}
  I.oninput=C.oninput=upd;upd();box.appendChild(d)},
 // OPCF 44R: the most it pays is your 44R limit minus their limit (s. 4), and never more than what is still missing (s. 6). Two amounts to move; the 44R limit stays.
 gap44(box,t){
  const d=document.createElement("div");d.className="xtool";
  d.innerHTML=`<h4>Try it: move the amounts</h4><p class="xhint">Your 44R limit is ${money(t.limit)}. The other driver is at fault, and nothing else is paid.</p>
<label class="xsl"><span>Their limit: <b data-o="their"></b></span><input type="range" data-i="their" min="200000" max="2000000" step="100000" value="${t.their}"></label>
<label class="xsl"><span>Your damages: <b data-o="dmg"></b></span><input type="range" data-i="dmg" min="100000" max="3000000" step="100000" value="${t.dmg}"></label>
<div class="xbar" aria-hidden="true"><i class="pi"></i><i class="gap"></i><i class="pc"></i></div>
<div class="xout" aria-live="polite"><p class="xpaid"></p><p class="xwhy"></p></div>`;
  const q=s=>d.querySelector(s),T=q('[data-i="their"]'),D=q('[data-i="dmg"]');
  function upd(){
   const th=+T.value,dm=+D.value,most=Math.max(0,t.limit-th),they=Math.min(th,dm),miss=dm-they,pay=Math.min(miss,most),left=miss-pay;
   q('[data-o="their"]').textContent=money(th);q('[data-o="dmg"]').textContent=money(dm);T.setAttribute("aria-valuetext",money(th));D.setAttribute("aria-valuetext",money(dm));
   q(".xpaid").innerHTML=`<b>44R: ${money(pay)}</b> · <b>Their insurer: ${money(they)}</b><span>${left?`Not paid by either: ${money(left)}.`:"Your damages are paid in full."}</span>`;
   q(".xwhy").textContent=!miss?"Their insurer pays all of it, so 44R has nothing to add."
    :!most?`Their limit is not lower than your ${money(t.limit)}, so there is no gap and 44R pays nothing.`
    :`The most 44R can pay: ${money(t.limit)} − ${money(th)} = ${money(most)}. Still missing: ${money(dm)} − ${money(they)} = ${money(miss)}. It pays the lower one.`;
   const w=v=>(100*v/dm).toFixed(2)+"%";q(".pi").style.width=w(they);q(".gap").style.width=w(left);q(".pc").style.width=w(pay)}
  T.oninput=D.oninput=upd;upd();box.appendChild(d)},
 // Sections 3 to 7: which coverage answers for a chosen share of fault. Says yes / part / no with the reason; draws only percentages the text gives.
 fault(box){
  const ic=b=>`<svg class="xic" viewBox="0 0 40 32" aria-hidden="true">${b}</svg>`,CARI=(x,c)=>`<g transform="translate(${x} 0)"><rect x="-9" y="14" width="18" height="7" rx="3" class="${c}"/><path d="M-6 14L-3 9H3L6 14Z" class="${c}"/><circle cx="-5" cy="22" r="2.4" class="xicw"/><circle cx="5" cy="22" r="2.4" class="xicw"/></g>`;
  const ICON={"Liability":ic(`<circle cx="11" cy="10" r="4" class="xicb"/><path d="M4 26Q4 16 11 16Q18 16 18 26Z" class="xicb"/><path d="M24 8L36 12V18Q36 25 30 28Q24 25 24 18Z" class="xica"/>`),
   "Accident Benefits":ic(`<rect x="8" y="4" width="24" height="24" rx="6" class="xica"/><path d="M20 9V23M13 16H27" class="xicl"/>`),
   "DCPD":ic(CARI(14,"xica")+`<text x="31" y="14" class="xict">$</text>`),
   "Collision":ic(CARI(11,"xica")+CARI(30,"xicb")+`<path d="M20 6L22 11L26 9L23 13" class="xicl"/>`),
   "Uninsured Automobile":ic(CARI(14,"xicb")+`<text x="31" y="14" class="xict">?</text>`)};
  const d=document.createElement("div");d.className="xtool";const nm="xf"+Math.random().toString(36).slice(2,7);
  const seg=(name,legend,opts,on)=>`<fieldset class="xseg"><legend>${legend}</legend><div>${opts.map(([v,t])=>`<label><input type="radio" name="${nm+name}" value="${v}"${v===on?" checked":""}><span>${t}</span></label>`).join("")}</div></fieldset>`;
  d.innerHTML=`<h4>Try it: choose the accident</h4>
${seg("f","How much of the accident was your fault?",[["0","0%"],["25","25%"],["50","50%"],["75","75%"],["100","100%"]],"25")}
${seg("o","The other car",[["ins","Insured"],["unins","No insurance, driver known"],["hit","Hit and run"]],"ins")}
<div class="xchk"><label><input type="checkbox" data-i="col" checked><span>I bought Collision</span></label><label><input type="checkbox" data-i="out"><span>I elected out of DCPD in writing</span></label></div>
<p class="xhint">The accident is in Ontario.</p>
<div class="xcar"><div class="xbar" aria-hidden="true"><i class="pd"></i><i class="py"></i></div><p class="xcap2"></p></div>
<ul class="xrows" aria-live="polite"></ul>`;
  const q=s=>d.querySelector(s),col=q('[data-i="col"]'),out=q('[data-i="out"]');
  const R=(name,v,cls,why,sec)=>`<li><span class="xvcol"><span class="xv ${cls}">${v}</span>${ICON[name]||""}</span><span class="xrt"><span class="xnm"><b>${name}</b> <span class="xsec">${sec}</span></span><span class="xwy">${why}</span></span></li>`;
  function upd(){
   const f=+q(`[name="${nm}f"]:checked`).value,o=q(`[name="${nm}o"]:checked`).value,bought=col.checked&&!out.checked,el=out.checked,nf=100-f;
   col.disabled=el;
   const rows=[];
   rows.push(f===0?R("Liability","No","no","The law doesn't hold you responsible for the others' losses, so there is nothing to pay for you.","Section 3")
     :R("Liability","Yes","yes","Pays others' injuries and property you damaged, for what the law holds you responsible for, up to your limit."+(o==="ins"?" An insured car's damage is paid by its own DCPD.":""),o==="ins"?"3.3, 6.2":"3.3"));
   rows.push(R("Accident Benefits","Yes","yes","Your own injuries, regardless of who caused the accident.","Section 4"));
   rows.push(el?R("DCPD","No","no","You elected out in writing, so it pays nothing for your car.","6.4.3")
     :o!=="ins"?R("DCPD","No","no","It works only if at least one other car in the accident is insured.","6.1")
     :f===100?R("DCPD","No","no","It pays only for the part you didn't cause. Here you caused all of it.","6.4.1")
     :f===0?R("DCPD","Yes","yes","Pays all of your car damage, minus its deductible.","6.2, 6.4")
     :R("DCPD","Part","yes",`Pays your car for the ${nf}% you didn't cause, and its deductible counts only at that same %.`,"6.2, 6.4"));
   rows.push(el?R("Collision","Not offered","no","After you elect out of DCPD, the insurer is not allowed to offer you Collision or Upset.","6.1, 7.1.2")
     :!col.checked?R("Collision","No","no","It is optional, and you didn't buy it.","7.1.2")
     :o==="ins"&&f===0?R("Collision","Not needed","no","DCPD pays all of your car damage. Collision covers only what DCPD doesn't.","7.1.1")
     :o==="ins"?R("Collision","Part","yes",`Pays your car for your own ${f}%, and the Collision deductible counts only at your ${f}%.`,"7.1.1, 7.3")
     :o==="unins"?R("Collision","Yes","yes","DCPD doesn't apply, so Collision covers your car, minus your deductible. The text doesn't say how it splits the bill with Section 5.","7.1.1, 7.3")
     :R("Collision","Yes","yes","Section 5 doesn't pay for your car when the driver is unknown, so Collision is the cover here, minus your deductible.","5.2.3, 7.1.2"));
   rows.push(o==="ins"?R("Uninsured Automobile","No","no","Only for a driver with no insurance or an unknown (hit-and-run) driver.","Section 5")
     :f===100?R("Uninsured Automobile","No","no","It pays what you could legally recover from the other driver. All the fault is yours, so there is nothing.","5.2.1")
     :o==="unins"?R("Uninsured Automobile","Yes","yes","Injuries: what you could legally recover from the other driver. Your car: what you could legally recover, up to $25,000, after a $300 deductible, because the driver is known.","5.2.1, 5.2.3")
     :R("Uninsured Automobile","Part","yes","Injuries: yes. Your car: no, because the driver is unknown.","5.2.1, 5.2.3"));
   q(".xrows").innerHTML=rows.join("");
   const show=o==="ins"&&!el;q(".xcar").hidden=!show;
   if(show){q(".pd").style.width=nf+"%";q(".py").style.width=f+"%";q(".py").className="py"+(bought?"":" none");
    q(".xcap2").innerHTML=`Your car's damage: <b class="cd">DCPD ${nf}%</b> · <b class="${bought?"cc":"cn"}">your ${f}%: ${bought?"Collision":"no Collision bought"}</b>`}}
  d.addEventListener("change",upd);upd();box.appendChild(d)}
};

/* ---------- one player ---------- */
/* task 362: one screen carries the step. The slide is the content; the step's full line sits behind a small "Details" chip.
   With a mouse, hovering the slide or the chip shows it as a pop-up, and it hides when the pointer leaves; keyboard focus on the chip shows it too.
   A tap (or click) pins it open in place, a second tap closes it. The cite stays in view as one small grey line. Listen and Read to me read the full line. */
const CHIP='<button type="button" class="xdchip" aria-expanded="false"><span aria-hidden="true">ⓘ</span> Details</button>';
const canHover=matchMedia("(hover: hover)");let xdN=0;
function dtip(holder,chip,hovers){const pop=holder.querySelector(".xdpop"),id="xdpop"+(++xdN),cls=(c,v)=>holder.classList.toggle(c,v);
  pop.id=id;chip.setAttribute("aria-controls",id);
  const pin=v=>{cls("xdpin",v);chip.setAttribute("aria-expanded",String(v))};
  chip.addEventListener("click",e=>{e.stopPropagation();pin(!holder.classList.contains("xdpin"))});
  const hov=v=>e=>{if(e.pointerType==="mouse"&&canHover.matches)cls("xdhov",v)};
  [chip,...hovers].forEach(t=>{t.addEventListener("pointerenter",hov(true));t.addEventListener("pointerleave",hov(false))});
  chip.addEventListener("focus",()=>{if(chip.matches(":focus-visible"))cls("xdfoc",true)});chip.addEventListener("blur",()=>cls("xdfoc",false));
  chip.addEventListener("keydown",e=>{if(e.key==="Escape"&&(holder.classList.contains("xdpin")||holder.classList.contains("xdfoc"))){e.preventDefault();pin(false);cls("xdfoc",false)}});
  return {close:()=>pin(false)}}
// a step's cite: its own cite, else the sentences of its line that are a cite (OAP 1, 1.7.3. / Fault Determination Rules, section 6 (2).), else the explainer's
const CITE_RE=/^(OAP 1\b|Statutory Condition|Fault Determination Rules|SABS\b|Reg\. \d|O\. Reg|Insurance Act|RIBA|By-Law)/;
function stepCite(st,x){if(st.cite!=null)return st.cite;
  const cs=st.say.split(/(?<=[.!?])\s+(?=[A-Z“"$])/).filter(t=>CITE_RE.test(t)&&/\d/.test(t)&&t.split(/\s+/).length<=16).map(t=>t.replace(/\.$/,""));
  if(cs.length)return cs.join(" · ");
  if(x.cite!=null)return x.cite;const m=/\(([^()]*[A-Za-z][^()]*\d[^()]*)\)\s*$/.exec(x.sub||"");return m?m[1]:/\d/.test(x.sub||"")?x.sub:""}
const rowCap=st=>st.cap||(st.on.head&&st.on.head[2])||st.say;

function mount(host,x){
  if(!x||host.dataset.ready)return;host.dataset.ready="1";host.classList.add("xpl");
  const box=document.createElement("div");box.className="xbox";box.setAttribute("data-noread","");box.setAttribute("role","group");box.setAttribute("aria-label","Step-by-step explainer: "+x.title);
  if(!x.steps){box.setAttribute("aria-label","Try it yourself: "+x.title);host.appendChild(box);TOOLS[x.tool.type](box,x.tool);if(x.quiz)quiz(box,x.quiz);foot(box,x);
    host.xplSteps=()=>[{el:()=>box,text:x.about}];return}
  const pic=picture(x.parts,x.height),n=x.steps.length;
  if(x.one){const run=()=>mountOne(host,box,x,pic,n);if(window.STEPS)run();else document.addEventListener("DOMContentLoaded",run,{once:true});return}
  box.innerHTML=`<div class="xstage"></div>
<div class="xcap" aria-live="polite"><div class="xcrow"><span class="xn"></span>${CHIP}</div><p class="xcite"></p><div class="xdpop" role="note"><p class="xsay"></p></div></div>
${x.manual?`<div class="xctl xman"><button type="button" class="btn ghost" data-x="back">Back</button><button type="button" class="btn" data-x="next">Next step</button></div>`:`<div class="xctl"><button type="button" class="btn" data-x="play"></button><button type="button" class="btn ghost" data-x="back">Back</button><button type="button" class="btn ghost" data-x="next">Next</button></div>`}
${V?`<div class="xopt"><button type="button" class="xspk" data-x="voice" aria-label="Listen" aria-pressed="false" title="Listen"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="xsb" d="M4 9h4l5-4v14l-5-4H4z"/><path class="xsw xsw1" d="M16 9.5a3.5 3.5 0 0 1 0 5"/><path class="xsw xsw2" d="M18.5 7a7 7 0 0 1 0 10"/><path class="xsx" d="M16.5 9.5l5 5m0-5l-5 5"/></svg><span class="xspl">Listen</span></button><button type="button" class="xlink" data-x="panel">Voice and speed</button></div>`:""}`;
  box.querySelector(".xstage").appendChild(pic.svg);host.appendChild(box);if(x.pace)box.style.setProperty("--xdur",(0.9*x.pace).toFixed(2)+"s");
  const el=k=>box.querySelector(`[data-x="${k}"]`),say=box.querySelector(".xsay"),num=box.querySelector(".xn"),cite=box.querySelector(".xcite");
  // task 362: the slide carries the step; its full line waits behind "Details" (hover the slide or the chip, focus it, or tap it); its cite stays in view
  const tip=dtip(box.querySelector(".xcap"),box.querySelector(".xdchip"),[box.querySelector(".xstage")]);
  let k=Math.max(0,Math.min(n-1,+(host.dataset.xk||0))),playing=false,timer=0,run=0;   // task 346: a question can open the explainer on its own step
  let vo=false;const voiceOn=()=>!!V&&vo;   // task 361: off until this player's own Listen tap, and not saved: a step change, a reload or an opened panel never starts speech
  // task 267: the speaker button is the voice setting (pressed = the steps are read aloud; task 361: for this player, until the page is left); its waves move while a step is being read
  const talk=v=>{const b=el("voice");if(b)b.classList.toggle("talking",!!v)};
  function draw(){const st=x.steps[k];pic.show(st.on);if(num.textContent!==`Step ${k+1} of ${n}`||say.dataset.k!==String(k)){num.textContent=`Step ${k+1} of ${n}`;say.textContent=st.say;say.dataset.k=k;cite.textContent=stepCite(st,x);tip.close()}
    if(el("play"))el("play").textContent=playing?"Pause":k===n-1?"Play all steps again":"Play all steps";
    el("back").setAttribute("aria-disabled",String(k===0));el("next").setAttribute("aria-disabled",String(k===n-1));
    if(V)el("voice").setAttribute("aria-pressed",String(voiceOn()))}
  function quiet(){run++;clearTimeout(timer);talk(false);if(V)V.hush(me)}
  // show this step; when playing, go on after the voice ends (or after reading time without voice)
  // on a small screen the caption changes length, so bring the picture back under the tabs if it slid up (only while the player is on screen)
  function keep(){const st=box.querySelector(".xstage");if(!st||box.closest("#side"))return;const nav=document.querySelector("nav.tabs"),nb=nav?nav.getBoundingClientRect().bottom:0,b=box.getBoundingClientRect(),r=st.getBoundingClientRect();
    if(b.bottom<nb||b.top>innerHeight)return;if(r.top<nb-4)scrollBy({top:r.top-nb-6})}
  function go(){quiet();draw();keep();const mine=run,s=x.steps[k].say,base=Math.max(4500,s.split(" ").length*370),read=base*(x.pace||1);
    const done=()=>{if(mine!==run)return;talk(false);clearTimeout(timer);if(!playing)return;
      timer=setTimeout(()=>{if(mine!==run)return;if(k<n-1){k++;go()}else{playing=false;draw()}},700)};
    if(voiceOn()&&V.say(me,s,done)){talk(true);if(playing)timer=setTimeout(done,base*1.8+3000)}   // safety net if the voice never says it has finished
    else if(playing)timer=setTimeout(done,read)}
  function stop(){if(!playing&&!(V&&V.owner()===me))return;playing=false;quiet();draw()}
  const me={stop,again:()=>go()};players.push(me);
  const others=()=>{if(V)V.quietGuide();players.forEach(p=>{if(p!==me)p.stop()})};
  function move(d){const t=k+d;if(t<0||t>=n)return;others();playing=false;k=t;go()}
  box.addEventListener("click",e=>{const b=e.target.closest("button[data-x]");if(!b)return;const a=b.dataset.x;
    if(a==="play"){if(playing){playing=false;quiet();draw();return}others();if(k===n-1)k=0;playing=true;go()}
    else if(a==="back")move(-1);else if(a==="next")move(1);else if(a==="panel")V.panel()
    else if(a==="voice"){const on=!voiceOn();vo=on;if(on)others();if(playing||on)go();else{quiet();draw()}}});
  box.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||!e.target.closest(".xctl"))return;
    if(e.key==="ArrowRight"){e.preventDefault();move(1)}else if(e.key==="ArrowLeft"){e.preventDefault();move(-1)}});
  const det=host.closest("details");for(let dd=det;dd;dd=dd.parentElement&&dd.parentElement.closest("details")){const D=dd;D.addEventListener("toggle",()=>{if(!D.open)stop()})}
  draw();
  if(x.tool)TOOLS[x.tool.type](box,x.tool);
  if(x.quiz)quiz(box,x.quiz);
  if(x.film)film(box,x.film,det);
  foot(box,x);
  // "Read this lesson to me" walks through the same steps
  host.xplSteps=()=>x.steps.map((s,i)=>({el:()=>box.querySelector(".xstage"),also:()=>[box.querySelector(".xcap")],before:()=>{playing=false;quiet();k=i;draw()},text:s.say}));
}

/* task 266: one screen (x.one): the picture on top, every step's words under it; each step lights in turn once in view and the picture
   takes that step's state; "Play again" restarts; the speaker button (Listen) reads each step as it lights. Reduced motion: the last state. */
function mountOne(host,box,x,pic,n){
  box.innerHTML=`<div class="xstage"></div><div class="sp xone" data-noabbr><div class="sphd"><span class="spt">Step by step</span><button type="button" class="spb" data-sp="again">Play again</button></div>`+
    x.steps.map(()=>`<div class="sps xdrow"><p class="spc"><span class="spct"></span> ${CHIP}</p><p class="xcite"></p><div class="xdpop" role="note"><p class="xsay"></p></div></div>`).join("")+`</div>`+
    (V?`<div class="xopt"><button type="button" class="xspk" data-x="voice" aria-label="Listen" aria-pressed="false" title="Listen"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="xsb" d="M4 9h4l5-4v14l-5-4H4z"/><path class="xsw xsw1" d="M16 9.5a3.5 3.5 0 0 1 0 5"/><path class="xsw xsw2" d="M18.5 7a7 7 0 0 1 0 10"/><path class="xsx" d="M16.5 9.5l5 5m0-5l-5 5"/></svg><span class="xspl">Listen</span></button><button type="button" class="xlink" data-x="panel">Voice and speed</button></div>`:"");
  box.querySelector(".xstage").appendChild(pic.svg);host.appendChild(box);
  const sp=box.querySelector(".xone"),ss=[...sp.querySelectorAll(".sps")];
  // task 362: each row is the step's short line (its cap, else the slide's heading); the full line waits behind its "Details" chip, the cite stays in view
  const tips=ss.map((e,k)=>{const st=x.steps[k];e.querySelector(".spct").textContent=`${k+1}. ${rowCap(st)}`;e.querySelector(".xsay").textContent=st.say;e.querySelector(".xcite").textContent=stepCite(st,x);
    return dtip(e,e.querySelector(".xdchip"),[e.querySelector(".spc")])});
  const stage=box.querySelector(".xstage"),hovRow=v=>ev=>{if(ev.pointerType!=="mouse"||!canHover.matches)return;ss.forEach(e=>e.classList.remove("xdhov"));if(v)ss[sp.STEP?sp.STEP.cur():0].classList.add("xdhov")};
  stage.addEventListener("pointerenter",hovRow(true));stage.addEventListener("pointerleave",hovRow(false));   // the slide shows the lit step's Details
  let vo=false;const voiceOn=()=>!!V&&vo,spk=box.querySelector('[data-x="voice"]');
  const talk=v=>{if(spk)spk.classList.toggle("talking",!!v)},mark=()=>{if(spk)spk.setAttribute("aria-pressed",String(voiceOn()))};
  const me={stop:()=>{if(V&&V.owner()===me)V.hush(me);talk(false)},again:()=>{}};players.push(me);
  const read=k=>{if(!voiceOn())return;players.forEach(p=>{if(p!==me)p.stop()});if(V.quietGuide)V.quietGuide();if(V.say(me,x.steps[k].say,()=>talk(false)))talk(true)};
  const ms=x.steps.slice(1).map((s,k)=>Math.max(4500,x.steps[k].say.split(" ").length*420));
  STEPS.player(sp,n,(k,anim)=>{pic.show(x.steps[k].on);ss.forEach((e,j)=>{e.classList.toggle("cur",j===k);e.classList.toggle("fut",j>k)});tips.forEach(t=>t.close());if(anim)read(k)},ms);
  mark();
  box.addEventListener("click",e=>{const b=e.target.closest("button[data-x]");if(!b)return;
    if(b.dataset.x==="panel")V.panel();
    else if(b.dataset.x==="voice"){const on=!voiceOn();vo=on;mark();if(on){read(sp.STEP.cur())}else me.stop()}});
  const det=host.closest("details");for(let dd=det;dd;dd=dd.parentElement&&dd.parentElement.closest("details")){const D=dd;D.addEventListener("toggle",()=>{if(!D.open)me.stop()})}
  if(x.quiz)quiz(box,x.quiz);
  foot(box,x);
  host.xplSteps=()=>x.steps.map((s,i)=>({el:()=>box.querySelector(".xstage"),also:()=>[ss[i]],before:()=>{me.stop();sp.STEP.go(i)},text:s.say}));
}

function foot(box,x){
  // task 317: a note over 35 words shows a short form (x.noteShort, else its leading whole sentences); the full note opens under "Details"
  const fit=x.note&&window.STEPS&&STEPS.capFit?STEPS.capFit(x.note,x.noteShort):[x.note||"",""];
  const more=()=>{if(!fit[1])return;const m=document.createElement("details");m.className="mtap xmore";m.innerHTML="<summary>Details</summary><p></p>";m.querySelector("p").textContent=fit[1];box.appendChild(m)};
  const f=document.createElement("p");f.className="xsrc";f.textContent=(fit[0]?fit[0]+" ":"")+"Source: ";
  if(!x.source.u){f.append(x.source.t+".");box.appendChild(f);more();return}   // a principle with no document to link to
  const a=document.createElement("a");a.href=x.source.u;a.target="_blank";a.rel="noopener";a.textContent=x.source.t;f.append(a,".");box.appendChild(f);more()}

/* ---------- the question under it ---------- */
function quiz(box,z){
  const d=document.createElement("div");d.className="xquiz";
  d.innerHTML=`<h4>Your turn</h4><p class="xq"></p><div class="opts"></div><p class="xfb" role="status"></p><button type="button" class="btn ghost" aria-expanded="false">Show the steps</button><div class="xsol" hidden><ol>${z.steps.map(s=>`<li>${s}</li>`).join("")}</ol></div>`;
  d.querySelector(".xq").textContent=z.q;const fb=d.querySelector(".xfb"),sol=d.querySelector(".xsol"),opts=d.querySelector(".opts"),b=d.querySelector(".btn");
  z.o.forEach((o,i)=>{const c=document.createElement("button");c.type="button";c.className="opt";c.innerHTML=`<span class="k">${i+1}</span><span></span>`;c.lastChild.textContent=o;
    c.onclick=()=>{if(c.getAttribute("aria-disabled")==="true")return;const ok=i===z.a;c.classList.add(ok?"right":"wrong");c.setAttribute("aria-disabled","true");
      if(ok)opts.querySelectorAll(".opt").forEach(q=>q.setAttribute("aria-disabled","true"));fb.className="xfb "+(ok?"ok":"no");fb.textContent=ok?z.yes:(z.why&&z.why[i])||z.no};opts.appendChild(c)});
  if(z.recipe)sol.appendChild(recipe(z.recipe));   /* task 243: the 3-step calculator recipe closes the solution */
  if(z.parts){const p=picture(z.parts,z.height);p.show(z.on);sol.prepend(p.svg)}
  b.onclick=()=>{const open=sol.hidden;sol.hidden=!open;b.setAttribute("aria-expanded",String(open));b.textContent=open?"Hide the steps":"Show the steps"};
  box.appendChild(d)}

/* ---------- the same rule as a short film: a picture first, the video only after a tap ---------- */
function film(box,f,det){
  const d=document.createElement("div");d.className="xfilm";
  d.innerHTML='<h4></h4><button type="button" class="xposter"><img alt="" loading="lazy" width="600" height="1067"><span class="xplay" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></span></button><p class="xinfo"></p>';
  d.querySelector("h4").textContent=f.t;d.querySelector(".xinfo").textContent=f.info;d.querySelector("img").src=f.poster;
  const b=d.querySelector("button");b.setAttribute("aria-label","Play the film. "+f.info);let v=null;
  const me={stop(){if(v)v.pause()}};players.push(me);if(det)det.addEventListener("toggle",()=>{if(!det.open)me.stop()});
  b.onclick=()=>{v=document.createElement("video");v.controls=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.poster=f.poster;v.src=f.src;v.setAttribute("aria-label",f.t+". "+f.info);
    v.addEventListener("play",()=>{if(V)V.quietGuide();players.forEach(p=>{if(p!==me)p.stop()});document.querySelectorAll("audio").forEach(a=>a.pause())});
    v.addEventListener("error",()=>{d.querySelector(".xinfo").textContent="The film didn't load. Check your connection and try again.";v.replaceWith(b);v=null;b.focus()});
    b.replaceWith(v);const p=v.play();if(p)p.catch(()=>{});v.focus({preventScroll:true})};
  box.appendChild(d)}

/* ---------- under a question's explanation: "Show me step by step", folded, mounted on first open ---------- */
// an explainer worked on its own example numbers: under a question with other numbers, the title says "Example (…)" first
function qtitle(x,t){return !x.ex||x.ex.nums.every(r=>r.test(t))?x.title:`Example (${x.ex.say}): ${x.ex.short}`}
/* task 243: the fault split as a 3-step calculator recipe. Task 458: 25% is pressed × 25 ÷ 100, because the exam calculator has no % key. Orange lines = the part you caused (Collision); green = the other driver's part (DCPD).
   rc: {f: your fault in %, bill, dc: the DCPD deductible (0 = none), co: the Collision deductible (absent = no Collision)}. */
function recipe(rc,name){const d=document.createElement("div");d.className="rcp";d.setAttribute("data-noabbr","");name=name||"DCPD";
  const r=v=>Math.round(v*100)/100,f=rc.f,g=100-rc.f,
   three=(k,ded)=>{const a=r(rc.bill*k/100),b=r(ded*k/100);return [`Bill × ${k} ÷ 100 → ${rc.bill} × ${k} ÷ 100 = ${a}`,ded?`Deductible × ${k} ÷ 100 → ${ded} × ${k} ÷ 100 = ${b}`:"No deductible here: nothing comes off",ded?`First answer minus second → ${a} − ${b} = ${r(a-b)}`:`The answer stays ${a}`]},
   ol=(c,l)=>`<ol class="${c}">${l.map(x=>`<li>${x}</li>`).join("")}</ol>`;
  let h;
  if(rc.co!=null){const t=three(g,rc.dc);
    h=`<p>Without brackets, do it in pieces. You caused ${f}%. The exam calculator has no % key, so press × ${f} ÷ 100.</p><p class="ro">Collision: 3 steps with ${f}% (the orange side):</p>${ol("ro",three(f,rc.co))}<p class="rg">${name}: the same 3 steps with ${g}% (the green side): ${rc.dc?t.map(x=>x.split(" → ")[1]).join("; "):`${rc.bill} × ${g} ÷ 100 = ${r(rc.bill*g/100)}; no ${name} deductible here, so nothing comes off`}.</p>`}
  else h=`<p>Without brackets, do it in pieces. The other driver caused ${g}%. The exam calculator has no % key, so press × ${g} ÷ 100.</p><p class="rg">${name}: 3 steps with ${g}% (the green side):</p>${ol("rg",three(g,rc.dc))}`;
  d.innerHTML=h+(window.CALC&&CALC.openFor?'<button type="button" class="btn ghost">Try it on the calculator</button>':"");
  const b=d.querySelector("button");if(b)b.onclick=e=>{e.stopPropagation();CALC.openFor(d)};return d}
function qlink(host,q){if(!q||!host)return;const t=q.q+" "+q.o[q.a];
  if(q.rc&&!host.querySelector(":scope > .rcp")){const nr0=host.querySelector(":scope > .nextrow"),rb=recipe(q.rc,/DC-PD/.test(q.q+q.e)?"DC-PD":"DCPD");if(nr0)host.insertBefore(rb,nr0);else host.appendChild(rb)}
  const x=EXPLAINERS.find(z=>z.asks&&z.asks.d.includes(q.d)&&[].concat(z.asks.re).every(r=>r.test(t))&&!(z.asks.not&&z.asks.not.test(t)));   // re: one pattern, or a list that must all match
  if(!x||host.querySelector(":scope > .qxpl"))return;
  if(x.id==="dcpd-collision-50"&&window.DCPD&&DCPD.ofQ&&DCPD.ofQ(q))return;   // task 263: this question has the one-screen DC-PD picture (dcpd.js) with its own numbers: one picture, not two
  const at=x.at&&x.at.re.test(t)?x.at:null;
  const d=document.createElement("details");d.className="qxpl";d.innerHTML='<summary>Show me step by step: <b></b></summary><div></div>';d.querySelector("b").textContent=at?at.title:qtitle(x,t);if(at)d.lastElementChild.dataset.xk=at.k;
  d.addEventListener("toggle",()=>{if(d.open)mount(d.lastElementChild,x)});
  const nr=host.querySelector(":scope > .nextrow");if(nr)host.insertBefore(d,nr);else host.appendChild(d)}   // before "Next question", so it reads as part of the answer

/* ---------- where they appear ---------- */
document.querySelectorAll("[data-explainer]").forEach(h=>mount(h,byId(h.dataset.explainer)));
const list=document.querySelector("#xplList");
if(list)EXPLAINERS.forEach(x=>{const d=document.createElement("details");d.className="xdet";d.dataset.xid=x.id;
  d.innerHTML='<summary><span class="xtt"></span><span class="w"></span></summary><div></div>';d.querySelector(".xtt").textContent=x.title;d.querySelector(".w").textContent=[x.sub,x.steps&&x.steps.length+" short steps",x.tool&&(x.tool.label||"try it yourself")].filter(Boolean).join(" · ");
  d.addEventListener("toggle",()=>{if(d.open)mount(d.lastElementChild,x)});list.appendChild(d)});
function openExplainer(id){location.hash="#practice";setTimeout(()=>{const d=document.querySelector(`#xplList [data-xid="${id}"]`);if(!d)return;d.open=true;
  if(window.abxOnce)abxOnce();   // task 818: hide the repeated spelled-out names above now, not during the scroll: it would stop too low
  const s=d.querySelector("summary");d.scrollIntoView({block:"start",behavior:reducedMotion.matches?"auto":"smooth"});s.focus({preventScroll:true})},90)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-open-explainer]");if(b)openExplainer(b.dataset.openExplainer)});
EXPLAINERS.forEach(x=>SEARCH.push({k:"Step by step",t:x.title,a:x.sub+". "+x.about,go:()=>openExplainer(x.id)}));
addEventListener("hashchange",()=>players.forEach(p=>p.stop()));
// for the Laws page (laws/*.js): the same players, tools and question box
window.XPL={recipe,mount,TOOLS,picture,quiz,foot,money,openExplainer,qlink,qtitle,EXPLAINERS,reducedMotion,stopAll:()=>players.forEach(p=>p.stop())};
})();
