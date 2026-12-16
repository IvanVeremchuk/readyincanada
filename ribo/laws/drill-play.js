/* Weak-spot drill: new questions for the blocks that had too few (driving other cars, agent vs broker, deductible by fault).
   Same format as the other *-play.js files; t:"weak" marks them for the drill. They also join normal Practice.
   Sources: OAP 1 (RIBO's Consolidated Examinee Resource, Dec 1, 2026) 2.2.3, 2.2.4, 6.2, 6.4.1, 6.4.2, 7.3; RIB Act s. 2 (2)(b). */
window.LAWQ=window.LAWQ||[];
window.LAWQ.push(
 {d:"auto",law:"oap",t:"weak",sec:"OAP 1, 2.2.3",
  q:"Your client borrows a friend's car now and then and dents it in a collision. What does your client's own OAP 1 pay for the damage to the friend's car?",
  o:["Nothing: Loss or Damage doesn't extend to other cars, and OPCF 27 would add it","Your client's Collision coverage, minus the deductible","Your client's DCPD, for the part your client didn't cause","Your client's Accident Benefits"],a:0,
  e:"Only Liability, Accident Benefits, Uninsured Automobile and DCPD extend to other cars, and only if a premium is shown for them on the Certificate (OAP 1, 2.2.3). Loss or Damage isn't one of them. DCPD doesn't help either: the friend's car is described in the friend's own policy, so the friend claims under their own DCPD (2.2.3; 6.2 example). OPCF 27 adds cover for damage to cars you don't own."},
 {d:"auto",law:"oap",t:"weak",sec:"OAP 1, 2.2.3",
  q:"Your client sometimes drives a car her employer owns, and has an accident in it. Which of her own OAP 1 coverages extend to that car?",
  o:["Liability, Accident Benefits, Uninsured Automobile and DCPD","Only Liability","Only Accident Benefits","None of them"],a:2,
  e:"For every coverage except Accident Benefits, the other car can't be owned, hired or leased by your employer or the employer of anyone in your household (OAP 1, 2.2.3). One exception: if she drives it while an excluded driver under that car's own policy, her policy gives Liability and Uninsured Automobile coverage."},
 {d:"auto",law:"oap",t:"weak",sec:"OAP 1, 2.2.3",
  q:"Your client drives his roommate's car to work every day. Which of his own OAP 1 coverages extend to it as an \"other automobile\"?",
  o:["All four: Liability, Accident Benefits, Uninsured Automobile and DCPD","Liability and Accident Benefits","None, because the roommate isn't a relative","Only Accident Benefits"],a:3,
  e:"Except for Accident Benefits, the other car can't be one that you or anyone living in your dwelling owns or regularly uses (OAP 1, 2.2.3). The roommate lives with him and he uses the car every day, so only Accident Benefits extend."},
 {d:"auto",law:"oap",t:"weak",sec:"OAP 1, 2.2.4",
  q:"Your client rents a car for 10 days on holiday. On top of the coverages in 2.2.3, which coverage does OAP 1 section 2.2.4 extend to the rented car?",
  o:["Loss or Damage to the rented car","Liability, for the renter's liability arising from the driver's negligence","DCPD for the rented car only","None: rented cars are never covered"],a:1,
  e:"Section 2.2.4 adds Liability for a car rented by you or your live-in spouse for 30 days or less, but only for the renter's liability arising from the driver's negligence, and only if the driver isn't an excluded driver under this policy (OAP 1, 2.2.4)."},
 {d:"gen",law:"rib",t:"weak",sec:"RIB Act, s. 2 (2)(b)",
  q:"Maria is an insurance agent licensed under the Insurance Act. She sells an insurance company's policies, within her licence. Must she also register as an insurance broker with RIBO?",
  o:["Yes: anyone who sells insurance must register with RIBO","No: a licensed agent acting within the licence is exempt","Yes, but only if she is paid by commission","Only if she also sells auto insurance"],a:1,
  e:"The rule that only registered brokers may act as brokers doesn't apply to an insurance agent licensed under the Insurance Act while acting within the authority of the licence (RIB Act, s. 2 (2)(b))."},
 {d:"auto",law:"oap",t:"weak",sec:"OAP 1, 6.4.2, 7.3",
  q:"Your client is 40% at fault for a collision in Ontario with an insured car. Her car has $10,000 of damage. Her DCPD deductible and her Collision deductible are both $500. What does each coverage pay?",
  o:["DCPD $6,000 and Collision $3,500","DCPD $5,500 and Collision $4,000","DCPD $5,800 and Collision $3,700","DCPD $5,700 and Collision $3,800"],a:3,
  e:"DCPD pays the 60% she didn't cause: $6,000, minus 60% of its $500 deductible ($300) = $5,700 (OAP 1, 6.4.2). Collision pays her 40%: $4,000, minus 40% of its $500 deductible ($200) = $3,800 (7.3). Together she pays one $500 deductible in all."},
 {d:"auto",law:"oap",t:"weak",sec:"OAP 1, 6.4.1, 6.4.2, 7.3",
  q:"Your client is 0% at fault in a collision in Ontario with an insured car, and didn't elect out of DCPD. His car has $6,000 of damage and his DCPD deductible is $300. What does he get?",
  o:["$6,000 from DCPD","$5,700 from Collision","$5,700 from DCPD","$6,000 from the other driver's Liability"],a:2,
  e:"DCPD pays the 100% he didn't cause, minus 100% of the $300 deductible: $5,700 (OAP 1, 6.4.1, 6.4.2). He can't sue the at-fault driver to get the deductible back (6.4.2). Collision's deductible is multiplied by his 0% at fault, and there is nothing left for Collision to pay (7.3)."}
);
