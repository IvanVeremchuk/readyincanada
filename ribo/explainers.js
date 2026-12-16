/* Animated step-by-step explainers. Loaded after extras.js.
   To add one: add an entry to EXPLAINERS, then put <div data-explainer="its-id"></div> in a lesson.
   It also shows up on the Practice page by itself; a topic in topics.js can point to it (6th value).

   parts:  things that can be on the picture. kind: "car", "person", "box" (w, h), "text" (size s | m | l), "brace" (w), "burst".
   steps:  say = the caption, also read aloud. on = which parts are visible: id:[x, y, text, tone]. Parts not listed fade out.
   The picture is 360 wide; x and y are the middle of each part. Tones: a, b, other, plain.
   film:   optional short video (src, poster, t = heading, info). It loads only when someone taps play.
   tool:   optional "try it yourself" part below the steps; type names a function in TOOLS (priority, fault). An explainer can be only a tool, with no steps.
   quiz:   one question with its steps hidden until asked. Answers here are not saved in the learner's progress. */
const EXPLAINERS=[
{id:"two-policies",d:"auto",
 title:"Two policies, one accident: who pays what?",
 sub:"OAP 1, section 2.3.2",
 about:"Under more than one policy: how your two policies share when you have an accident in a friend's car.",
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
  {say:"You drive a friend's car and have an accident. That car is on neither of your policies. So A and B share.",
   on:{nameA:[56,18,"Your policy A"],sumA:[56,44,"$200,000"],a1:[56,167,"$100K"],a2:[56,129,"$100K"],carA:[56,222],
       nameB:[180,18,"Your policy B"],sumB:[180,44,"$300,000"],b1:[180,167,"$100K"],b2:[180,129,"$100K"],b3:[180,91,"$100K"],carB:[180,222],
       f1:[300,146,"Friend's car"],f2:[300,168,"on neither policy"],carF:[300,222],hit:[341,206]}},
  {say:"Put all the blocks together: 2 and 3 make 5. This only finds the shares. It is not what they pay.",
   on:{head:[180,50,"2 + 3 = 5 blocks"],a1:[40,112,"$100K"],a2:[110,112,"$100K"],b1:[180,112,"$100K"],b2:[250,112,"$100K"],b3:[320,112,"$100K"],foot:[180,164,"only to find the shares"]}},
  {say:"A has 2 of the 5 blocks, so A's share is two fifths. B has 3 of the 5, so B's share is three fifths.",
   on:{head:[180,50,"The shares"],a1:[40,112,"$100K"],a2:[110,112,"$100K"],b1:[180,112,"$100K"],b2:[250,112,"$100K"],b3:[320,112,"$100K"],
       brA:[75,140],brB:[250,140],numA:[75,180,"2 of 5"],numB:[250,180,"3 of 5"],capA:[75,206,"policy A"],capB:[250,206,"policy B"]}},
  {say:"Together they never pay more than the highest limit. That is B's $300,000. Cut it into 5 slices of $60,000.",
   on:{head:[180,40,"$300,000"],sub:[180,66,"the most they pay together"],s1:[40,112,"$60K","plain"],s2:[110,112,"$60K","plain"],s3:[180,112,"$60K","plain"],s4:[250,112,"$60K","plain"],s5:[320,112,"$60K","plain"],foot:[180,164,"5 slices of $60,000"]}},
  {say:"A pays 2 slices: at most $120,000. B pays 3 slices: at most $180,000.",
   on:{head:[180,40,"$300,000"],sub:[180,66,"the most they pay together"],s1:[40,112,"$60K","a"],s2:[110,112,"$60K","a"],s3:[180,112,"$60K","b"],s4:[250,112,"$60K","b"],s5:[320,112,"$60K","b"],
       brA:[75,142],brB:[250,142],numA:[75,182,"$120,000"],numB:[250,182,"$180,000"],capA:[75,208,"A, at most"],capB:[250,208,"B, at most"]}},
  {say:"A smaller accident, $50,000? Same shares. 5 slices of $10,000. A pays $20,000 and B pays $30,000.",
   on:{head:[180,40,"$50,000"],sub:[180,66,"a smaller accident, same shares"],s1:[40,112,"$10K","a"],s2:[110,112,"$10K","a"],s3:[180,112,"$10K","b"],s4:[250,112,"$10K","b"],s5:[320,112,"$10K","b"],
       brA:[75,142],brB:[250,142],numA:[75,182,"$20,000"],numB:[250,182,"$30,000"],capA:[75,208,"A pays"],capB:[250,208,"B pays"]}}],
 quiz:{
  q:"Your policy A has a limit of $100,000. Your policy B has $400,000. You have a very big accident in a friend's car that is on neither policy. How much does A pay at most?",
  o:["$20,000","$80,000","$100,000","$200,000"],a:1,
  yes:"Right: at most $80,000.",no:"Not yet. Try again, or look at the steps.",
  steps:["<b>1 + 4 = 5 blocks.</b> A has 1, B has 4.","<b>A's share is 1 of 5.</b>","<b>$400,000</b> is the highest limit. Cut it into 5 slices of <b>$80,000</b>.","A pays 1 slice: at most <b>$80,000</b>. B pays 4 slices: at most $320,000."],
  height:140,
  parts:{s1:{kind:"box",w:64,h:44,tone:"a"},s2:{kind:"box",w:64,h:44,tone:"b"},s3:{kind:"box",w:64,h:44,tone:"b"},s4:{kind:"box",w:64,h:44,tone:"b"},s5:{kind:"box",w:64,h:44,tone:"b"},
   brA:{kind:"brace",w:64,tone:"a"},brB:{kind:"brace",w:274,tone:"b"},numA:{kind:"text",size:"m",tone:"a"},numB:{kind:"text",size:"l",tone:"b"},capA:{kind:"text",size:"s"},capB:{kind:"text",size:"s"}},
  on:{s1:[40,30,"$80K"],s2:[110,30,"$80K"],s3:[180,30,"$80K"],s4:[250,30,"$80K"],s5:[320,30,"$80K"],brA:[40,60],brB:[215,60],numA:[42,98,"$80,000"],numB:[215,100,"$320,000"],capA:[42,124,"A"],capB:[215,124,"B"]}},
 film:{src:"video/two-policies.mp4",poster:"video/two-policies.jpg",t:"Watch it as a short film",info:"70 seconds, with captions. AI voice."},
 note:"This example only shows how your own two policies share.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 section 2.3.2, printed pages 15 and 16",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"one-policy-two-names",d:"auto",
 title:"One policy, two names: they sue each other",
 sub:"OAP 1, section 3.3.4",
 about:"More than one named insured: both are protected against each other's claims, but they share one limit.",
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
   on:{head:[180,30,"One policy: $500,000"],p1:[40,78,"$100K"],p2:[110,78,"$100K"],p3:[180,78,"$100K"],p4:[250,78,"$100K"],p5:[320,78,"$100K"],pA:[60,170],nA:[60,220,"Anna"],pB:[300,170],nB:[300,220,"Ben"],van:[180,190],hit:[232,172]}},
  {say:"They sue each other. The insurer protects both of them, as if each one had a separate policy.",
   on:{head:[180,30,"Both are protected"],sub:[180,56,"as if there were two policies"],shA:[92,104,"Protected"],shB:[268,104,"Protected"],pA:[92,170],nA:[92,220,"Ben sues Anna"],pB:[268,170],nB:[268,220,"Anna sues Ben"]}},
  {say:"The court decides. Anna wins $300,000. Ben wins $500,000. Together that is 8 blocks, or $800,000.",
   on:{head:[180,30,"Won in court: $800,000"],w1:[24,84,"1"],w2:[65,84,"1"],w3:[106,84,"1"],w4:[155,84,"1"],w5:[196,84,"1"],w6:[237,84,"1"],w7:[278,84,"1"],w8:[319,84,"1"],brA:[65,112],brB:[237,112],numA:[65,152,"$300,000"],numB:[237,152,"$500,000"],capA:[65,178,"Anna"],capB:[237,178,"Ben"]}},
  {say:"But there is only one limit: 5 blocks for both together. So the insurer pays at most $500,000. The other $300,000 is not paid by this policy.",
   on:{head:[180,30,"Won in court: $800,000"],w1:[24,68,"1"],w2:[65,68,"1"],w3:[106,68,"1"],w4:[155,68,"1"],w5:[196,68,"1"],w6:[237,68,"1"],w7:[278,68,"1"],w8:[319,68,"1"],sub:[180,114,"one policy pays for both together, at most:"],p1:[40,146,"$100K"],p2:[110,146,"$100K"],p3:[180,146,"$100K"],p4:[250,146,"$100K"],p5:[320,146,"$100K"],foot:[180,192,"$500,000"],low:[180,218,"$300,000 is over the limit"]}},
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
  nR:{kind:"text",size:"s"},nD:{kind:"text",size:"s"},nO:{kind:"text",size:"s"},lowO:{kind:"text",size:"s"}},
 steps:[
  {say:"A rented car has three roles. The renter rented it. The driver drives it. The owner is the rental company.",
   on:{head:[180,30,"A rented car"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"There is an accident. People who had a loss make claims against the driver, the renter and the owner.",
   on:{head:[180,30,"Others make claims"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],hit:[334,118],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"If the renter has insurance for this, the renter's policy pays first.",
   on:{head:[180,30,"Who pays first?"],n1:[70,74,"1st"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"If that is used up, and the driver has insurance, the driver's policy pays next.",
   on:{head:[180,30,"Who pays next?"],n1:[70,74,"1st"],n2:[180,74,"2nd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"If that is used up too, the owner's policy pays last. That is the rental company's policy.",
   on:{head:[180,30,"Who pays last?"],n1:[70,74,"1st"],n2:[180,74,"2nd"],n3:[290,74,"3rd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"Each insurer pays no more than the limit it agreed to.",
   on:{head:[180,30,"Each up to its limit"],n1:[70,74,"1st"],n2:[180,74,"2nd"],n3:[290,74,"3rd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}},
  {say:"Remember: renter, driver, owner. Even if you are the one driving, the renter's policy comes first.",
   on:{mem:[180,30,"Renter → Driver → Owner"],n1:[70,74,"1st"],n2:[180,74,"2nd"],n3:[290,74,"3rd"],pR:[70,128],nR:[70,182,"Renter"],pD:[180,128],nD:[180,182,"Driver"],car:[290,140],nO:[290,182,"Owner"],lowO:[290,204,"rental company"]}}],
 quiz:{
  q:"Your friend rents a car. You both have car insurance. You drive it and cause an accident in Ontario. Other people claim for their losses. Whose policy pays first?",
  o:["Yours, because you were driving","Your friend's, because your friend rented it","The rental company's, because it owns the car","All three share equally"],a:1,
  yes:"Right: the renter's policy pays first.",no:"Not yet. Try again, or look at the steps.",
  steps:["Your friend rented the car, so your friend is the <b>renter</b>: that policy pays first.","If it is used up, <b>your</b> policy pays next: you are the driver.","If that is used up too, the <b>rental company's</b> policy pays last.","Each pays no more than its own limit. Who was driving doesn't change the order."]},
 note:"This order is for liability claims against the renter, driver or owner of a rented car. Each one counts only if that person has insurance for the claim. Rent also means lease here.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 section 3.3.5, printed pages 20 and 21",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"uninsured-95-5",d:"auto",
 title:"Uninsured driver: 95% for injuries, 5% for the car",
 sub:"OAP 1, section 5.5",
 about:"When an uninsured driver causes both injuries and car damage, injuries come first on 95% of the money and the car on 5%. Move the amounts and see what is paid.",
 height:200,
 parts:{
  head:{kind:"text",size:"l"},car:{kind:"car",tone:"a"},hit:{kind:"burst"},pA:{kind:"person",tone:"b"},pB:{kind:"person",tone:"b"},
  carL:{kind:"text",size:"s"},injL:{kind:"text",size:"s"},
  tot:{kind:"box",w:300,h:40,tone:"plain"},bI:{kind:"box",w:285,h:40,tone:"a"},bC:{kind:"box",w:15,h:40,tone:"other"},
  capI:{kind:"text",size:"s",tone:"a"},capC:{kind:"text",size:"s"}},
 steps:[
  {say:"A driver with no insurance causes an accident in Ontario. You know who the driver is. Your $20,000 car is destroyed, and you and your spouse are hurt: $350,000 in injuries.",
   on:{head:[180,30,"Uninsured driver"],car:[90,112],hit:[134,96],pA:[238,106],pB:[288,106],carL:[90,162,"Your car: $20,000"],injL:[262,162,"Injuries: $350,000"]}},
  {say:"Your own Uninsured Automobile coverage pays. In the book's example, it pays no more than $200,000.",
   on:{head:[180,30,"At most $200,000"],tot:[180,96,"$200,000"],carL:[90,162,"Your car: $20,000"],injL:[262,162,"Injuries: $350,000"]}},
  {say:"But the claims add up to $370,000. How is the $200,000 shared?",
   on:{head:[180,30,"Claims: $370,000"],tot:[180,96,"$200,000"],carL:[90,162,"Your car: $20,000"],injL:[262,162,"Injuries: $350,000"]}},
  {say:"Injuries come first on 95% of the money: $190,000.",
   on:{head:[180,30,"Injuries first: 95%"],bI:[172.5,96,"$190,000"],capI:[180,150,"95% for injuries: $190,000"]}},
  {say:"Damage to the car comes first on the other 5%: $10,000.",
   on:{head:[180,30,"The car first: 5%"],bI:[172.5,96,"$190,000"],bC:[322.5,96,""],capI:[180,150,"95% for injuries: $190,000"],capC:[180,176,"5% for the car: $10,000"]}},
  {say:"So injuries get $190,000 and the car gets $10,000. The other $170,000 is not paid: $200,000 is the most.",
   on:{head:[180,30,"Paid: $200,000"],bI:[172.5,96,"$190,000"],bC:[322.5,96,""],capI:[180,150,"95% for injuries: $190,000"],capC:[180,176,"5% for the car: $10,000"]}}],
 tool:{type:"priority",limit:200000,inj:350000,car:20000,injMax:400000,carMax:40000,ded:300,cap:25000},
 quiz:{
  q:"Same rule, same $200,000. An identified driver with no insurance causes $300,000 in injuries and $40,000 of damage to your car. What is the most paid for the car?",
  o:["$10,000","$24,700","$25,000","$39,700"],a:0,
  yes:"Right: $10,000, the car's 5%.",no:"Not yet. Try again, or look at the steps.",
  steps:["The claims add up to more than $200,000, so the 95% / 5% rule decides.","The car comes first on 5% of $200,000: <b>$10,000</b>.","Injuries need more than their 95% ($190,000), so nothing is left over for the car.","The $25,000 cap and the $300 deductible (5.2.3) don't change it: $10,000 is lower."]},
 note:"$200,000 is the limit in the book's example. Section 5 pays for car damage only when the uninsured driver is identified (5.2.3).",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 sections 5.2.3 and 5.5, printed pages 30, 33 and 34",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}},
{id:"who-pays-what",d:"auto",
 title:"Who pays what after an accident?",
 sub:"OAP 1, sections 3 to 7",
 about:"Choose how much of an accident was your fault and see which coverage pays: liability, accident benefits, DCPD, collision and uninsured automobile.",
 tool:{type:"fault"},
 quiz:{
  q:"You are 25% at fault in an accident in Ontario. The other car is insured, and you didn't elect out of DCPD. Your car has $8,000 of damage. How much does DCPD pay, before the deductible?",
  o:["$0","$2,000","$6,000","$8,000"],a:2,
  yes:"Right: $6,000, the 75% you didn't cause.",no:"Not yet. Try again, or look at the steps.",
  steps:["You were 25% at fault, so 75% was not your fault.","DCPD pays for the part you didn't cause: 75% × $8,000 = <b>$6,000</b> (6.4.1).","Your own 25% ($2,000) is for Collision, if you bought it (7.1.1).","A deductible may come off each one (6.4.2, 7.3)."]},
 note:"This shows which coverage answers, not amounts. Fault comes from the Fault Determination Rules (6.4.1).",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), OAP 1 sections 1, 3.3, 4, 5.2, 6, 7.1 and 7.3",
  u:"https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf"}}
];

(function(){
const NS="http://www.w3.org/2000/svg",V=window.riboVoice||null;
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
const byId=id=>EXPLAINERS.find(x=>x.id===id);
const players=[];

/* ---------- picture: parts that move from step to step ---------- */
function shape(p){
  if(p.kind==="car")return '<rect class="xf" x="-38" y="-12" width="76" height="17" rx="6"/><path class="xf" d="M-24 -10 L-16 -26 H12 L24 -10 Z"/><circle class="xw" cx="-21" cy="6" r="7.5"/><circle class="xw" cx="21" cy="6" r="7.5"/>';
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
    let fresh=false;Object.keys(parts).forEach(id=>{const s=on[id],g=els[id];if(s&&!g.matches(".xp:not(.off)")){g.setAttribute("class","xp off");g.style.transform=`translate(${s[0]}px,${s[1]}px)`;fresh=true}});
    if(fresh)svg.getBoundingClientRect();
    Object.entries(parts).forEach(([id,p])=>{const g=els[id],s=on[id];
    g.setAttribute("class","xp t-"+((s&&s[3])||g.dataset.tone||p.tone||"plain")+(s?"":" off"));if(!s)return;
    if(s[3])g.dataset.tone=s[3];g.style.transform=`translate(${s[0]}px,${s[1]}px)`;
    const t=g.querySelector("text");if(t&&s[2]!=null)t.textContent=s[2]})}}}

/* ---------- "try it yourself" parts: tool.type picks one ---------- */
const money=v=>"$"+Math.round(v).toLocaleString("en-CA");
const TOOLS={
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
 // Sections 3 to 7: which coverage answers for a chosen share of fault. Says yes / part / no with the reason; draws only percentages the text gives.
 fault(box){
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
  const R=(name,v,cls,why,sec)=>`<li><span class="xv ${cls}">${v}</span><span class="xrt"><span class="xnm"><b>${name}</b> <span class="xsec">${sec}</span></span><span class="xwy">${why}</span></span></li>`;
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
     :R("DCPD","Part","yes",`Pays your car for the ${nf}% you didn't cause, minus that share of its deductible.`,"6.2, 6.4"));
   rows.push(el?R("Collision","Not offered","no","After you elect out of DCPD, the insurer is not allowed to offer you Collision or Upset.","6.1, 7.1.2")
     :!col.checked?R("Collision","No","no","It is optional, and you didn't buy it.","7.1.2")
     :o==="ins"&&f===0?R("Collision","Not needed","no","DCPD pays all of your car damage. Collision covers only what DCPD doesn't.","7.1.1")
     :o==="ins"?R("Collision","Part","yes",`Pays your car for your own ${f}%, minus your ${f}% share of the Collision deductible.`,"7.1.1, 7.3")
     :o==="unins"?R("Collision","Yes","yes","DCPD doesn't apply, so Collision covers your car, minus your deductible. The text doesn't say how it shares with Section 5.","7.1.1, 7.3")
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
function mount(host,x){
  if(!x||host.dataset.ready)return;host.dataset.ready="1";host.classList.add("xpl");
  const box=document.createElement("div");box.className="xbox";box.setAttribute("data-noread","");box.setAttribute("role","group");box.setAttribute("aria-label","Step-by-step explainer: "+x.title);
  if(!x.steps){box.setAttribute("aria-label","Try it yourself: "+x.title);host.appendChild(box);TOOLS[x.tool.type](box,x.tool);if(x.quiz)quiz(box,x.quiz);foot(box,x);
    host.xplSteps=()=>[{el:()=>box,text:x.about}];return}
  const pic=picture(x.parts,x.height),n=x.steps.length;
  box.innerHTML=`<div class="xstage"></div>
<p class="xcap" aria-live="polite"><span class="xn"></span><span class="xsay"></span></p>
<div class="xctl"><button type="button" class="btn" data-x="play"></button><button type="button" class="btn ghost" data-x="back">Back</button><button type="button" class="btn ghost" data-x="next">Next</button></div>
${V?`<div class="xopt"><label><input type="checkbox" data-x="voice"> Computer voice</label><button type="button" class="xlink" data-x="panel">Voice and speed</button></div>`:""}`;
  box.querySelector(".xstage").appendChild(pic.svg);host.appendChild(box);
  const el=k=>box.querySelector(`[data-x="${k}"]`),say=box.querySelector(".xsay"),num=box.querySelector(".xn");
  let k=0,playing=false,timer=0,run=0;
  const voiceOn=()=>!!V&&store.get("ribo-xpl-voice",true);
  function draw(){pic.show(x.steps[k].on);const s=x.steps[k].say;if(say.textContent!==s){num.textContent=`Step ${k+1} of ${n}`;say.textContent=s}
    el("play").textContent=playing?"Pause":k===n-1?"Play again":"Play";
    el("back").setAttribute("aria-disabled",String(k===0));el("next").setAttribute("aria-disabled",String(k===n-1));
    if(V)el("voice").checked=voiceOn()}
  function quiet(){run++;clearTimeout(timer);if(V)V.hush(me)}
  // show this step; when playing, go on after the voice ends (or after reading time without voice)
  function go(){quiet();draw();const mine=run,s=x.steps[k].say,read=Math.max(4500,s.split(" ").length*370);
    const done=()=>{if(mine!==run)return;clearTimeout(timer);if(!playing)return;
      timer=setTimeout(()=>{if(mine!==run)return;if(k<n-1){k++;go()}else{playing=false;draw()}},700)};
    if(voiceOn()&&V.say(me,s,done)){if(playing)timer=setTimeout(done,read*2.2+4000)}
    else if(playing)timer=setTimeout(done,read)}
  function stop(){if(!playing&&!(V&&V.owner()===me))return;playing=false;quiet();draw()}
  const me={stop,again:()=>go()};players.push(me);
  const others=()=>{if(V)V.quietGuide();players.forEach(p=>{if(p!==me)p.stop()})};
  function move(d){const t=k+d;if(t<0||t>=n)return;others();playing=false;k=t;go()}
  box.addEventListener("click",e=>{const b=e.target.closest("button[data-x]");if(!b)return;const a=b.dataset.x;
    if(a==="play"){if(playing){playing=false;quiet();draw();return}others();if(k===n-1)k=0;playing=true;go()}
    else if(a==="back")move(-1);else if(a==="next")move(1);else if(a==="panel")V.panel()});
  if(V)el("voice").onchange=()=>{store.set("ribo-xpl-voice",el("voice").checked);if(playing)go();else quiet()};
  box.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||!e.target.closest(".xctl"))return;
    if(e.key==="ArrowRight"){e.preventDefault();move(1)}else if(e.key==="ArrowLeft"){e.preventDefault();move(-1)}});
  const det=host.closest("details");if(det)det.addEventListener("toggle",()=>{if(!det.open)stop()});
  draw();
  if(x.tool)TOOLS[x.tool.type](box,x.tool);
  if(x.quiz)quiz(box,x.quiz);
  if(x.film)film(box,x.film,det);
  foot(box,x);
  // "Read this lesson to me" walks through the same steps
  host.xplSteps=()=>x.steps.map((s,i)=>({el:()=>box.querySelector(".xstage"),also:()=>[box.querySelector(".xcap")],before:()=>{playing=false;quiet();k=i;draw()},text:s.say}));
}

function foot(box,x){
  const f=document.createElement("p");f.className="xsrc";f.textContent=(x.note?x.note+" ":"")+"Source: ";
  const a=document.createElement("a");a.href=x.source.u;a.target="_blank";a.rel="noopener";a.textContent=x.source.t;f.append(a,".");box.appendChild(f)}

/* ---------- the question under it ---------- */
function quiz(box,z){
  const d=document.createElement("div");d.className="xquiz";
  d.innerHTML=`<h4>Your turn</h4><p class="xq"></p><div class="opts"></div><p class="xfb" role="status"></p><button type="button" class="btn ghost" aria-expanded="false">Show the steps</button><div class="xsol" hidden><ol>${z.steps.map(s=>`<li>${s}</li>`).join("")}</ol></div>`;
  d.querySelector(".xq").textContent=z.q;const fb=d.querySelector(".xfb"),sol=d.querySelector(".xsol"),opts=d.querySelector(".opts"),b=d.querySelector(".btn");
  z.o.forEach((o,i)=>{const c=document.createElement("button");c.type="button";c.className="opt";c.innerHTML=`<span class="k">${i+1}</span><span></span>`;c.lastChild.textContent=o;
    c.onclick=()=>{if(c.getAttribute("aria-disabled")==="true")return;const ok=i===z.a;c.classList.add(ok?"right":"wrong");c.setAttribute("aria-disabled","true");
      if(ok)opts.querySelectorAll(".opt").forEach(q=>q.setAttribute("aria-disabled","true"));fb.className="xfb "+(ok?"ok":"no");fb.textContent=ok?z.yes:z.no};opts.appendChild(c)});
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

/* ---------- where they appear ---------- */
document.querySelectorAll("[data-explainer]").forEach(h=>mount(h,byId(h.dataset.explainer)));
const list=document.querySelector("#xplList");
if(list)EXPLAINERS.forEach(x=>{const d=document.createElement("details");d.className="xdet";d.dataset.xid=x.id;
  d.innerHTML='<summary><span class="xtt"></span><span class="w"></span></summary><div></div>';d.querySelector(".xtt").textContent=x.title;d.querySelector(".w").textContent=[x.sub,x.steps&&x.steps.length+" short steps",x.tool&&"try it yourself"].filter(Boolean).join(" · ");
  d.addEventListener("toggle",()=>{if(d.open)mount(d.lastElementChild,x)});list.appendChild(d)});
function openExplainer(id){location.hash="#practice";setTimeout(()=>{const d=document.querySelector(`#xplList [data-xid="${id}"]`);if(!d)return;d.open=true;
  const s=d.querySelector("summary");d.scrollIntoView({block:"start",behavior:reducedMotion.matches?"auto":"smooth"});s.focus({preventScroll:true})},90)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-open-explainer]");if(b)openExplainer(b.dataset.openExplainer)});
EXPLAINERS.forEach(x=>SEARCH.push({k:"Step by step",t:x.title,a:x.sub+". "+x.about,go:()=>openExplainer(x.id)}));
addEventListener("hashchange",()=>players.forEach(p=>p.stop()));
})();
