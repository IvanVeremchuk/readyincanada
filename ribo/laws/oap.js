/* Law 1: OAP 1, the Ontario Automobile Policy (Owner's Policy), as printed in RIBO's Consolidated Examinee Resource.
   "The PDF, but visual": the policy's own numbering and titles, one card per numbered part, plain words first,
   the exact wording one tap away, remember hooks with their section, pictures where they help.

   Data-driven so more Sections can be added from another file (load it after this one):
     OAPR.add([{num:"5", title:"Uninsured Automobile Coverage", plain:"one-line purpose"},
               {num:"5.1.1", title:"…", plain:"…", remember:[["7 days","what it is","5.3.4"]], exam:"high"|"med"|null,
                quote:["short exact wording","5.3.4"]|null, fig:()=>element|null, figcap:"…", list:[["text","sec"]],
                more:"html"|null, terms:{word:"plain explanation"}, links:["explainer-id"], quiz:{q,o,a,yes,no,steps}}]);
   Entries render in numeric order; a top-level "N" entry is the coloured Section band. Adding after the
   first render re-draws the reader in place. */
(function(){
"use strict";
const SRC="https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const idOf=num=>"lw-oap-"+String(num).replace(/[.\s]+/g,"-");
const key=num=>String(num).split(".").map(Number);
const cmp=(a,b)=>{const x=key(a.num),y=key(b.num);for(let i=0;i<Math.max(x.length,y.length);i++){const p=x[i]===undefined?-1:x[i],q=y[i]===undefined?-1:y[i];if(p!==q)return p-q}return 0};

/* The eight Sections, titles as in the policy's contents. Sections not yet added show greyed as "coming". */
const SECTIONS={1:"Introduction",2:"What Automobiles Are Covered",3:"Liability Coverage",4:"Accident Benefits Coverage",
  5:"Uninsured Automobile Coverage",6:"Direct Compensation – Property Damage Coverage",7:"Loss or Damage Coverages (Optional)",8:"Statutory Conditions"};

/* ---------- small SVG kit (360 wide, CSS variables only) ---------- */
function svg(w,h,label,inner){const d=document.createElement("div");
  d.innerHTML=`<svg class="lw-oap-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;return d.firstChild}
// T(x, y, text, {s:size, b:bold, m:muted, c:tone colour, a:"start"|"end"})
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||13}" text-anchor="${o.a||"middle"}" class="lw-oap-t${o.b?" lw-oap-tb":""}${o.m?" lw-oap-tm":""}${o.c?" lw-oap-tc-"+o.c:""}">${esc(s)}</text>`;
const R=(x,y,w,h,tone)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="lw-oap-r lw-oap-${tone||"n"}"/>`;
const L=(x1,y1,x2,y2,dash)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="lw-oap-ln"${dash?' stroke-dasharray="5 4"':""}/>`;
const DOT=(x,y,tone)=>`<circle cx="${x}" cy="${y}" r="7" class="lw-oap-r lw-oap-${tone||"a"}"/>`;
const ARROW=(x,y)=>`<path d="M${x-7} ${y-5} L${x} ${y+4} L${x+7} ${y-5}" class="lw-oap-ln"/>`;

const FIG={
 required(){const row=(x,y,a,b)=>R(x,y,172,36,"n")+T(x+8,y+16,a,{a:"start",s:13,b:1})+T(x+8,y+31,b,{a:"start",s:12,m:1});
  return svg(360,214,"Required by law: Liability, Accident Benefits, Uninsured Automobile, and Direct Compensation – Property Damage. Optional: increased Liability, Loss or Damage, and more accident benefits.",
  R(4,4,172,42,"ok")+T(90,22,"Required by law",{b:1,s:14})+T(90,39,"car on an Ontario highway",{s:12,m:1})+
  [["Liability","Section 3"],["Accident Benefits","Section 4"],["Uninsured Automobile","Section 5"],["DCPD","Section 6"]].map((r,i)=>row(4,54+i*40,r[0],r[1])).join("")+
  R(184,4,172,42,"a")+T(270,22,"Optional",{b:1,s:14})+T(270,39,"you choose to buy",{s:12,m:1})+
  [["Increased Liability","beyond the minimum"],["Loss or Damage","Section 7"],["More accident benefits","income, caregiver, funeral…"]].map((r,i)=>row(184,54+i*40,r[0],r[1])).join(""))},
 territory(){
  let wave="M66 176";for(let x=66;x<294;x+=19)wave+=` q 4.75 -6 9.5 0 q 4.75 6 9.5 0`;
  return svg(360,222,"Where you are covered: Canada, the United States, any other place named in the Statutory Accident Benefits Schedule, and on a vessel travelling between ports of those countries. All dollar limits are in Canadian funds.",
  R(8,8,168,62,"ok")+T(92,36,"Canada",{b:1,s:17})+T(92,56,"covered",{m:1,s:12})+
  R(184,8,168,62,"ok")+T(268,36,"United States",{b:1,s:17})+T(268,56,"covered",{m:1,s:12})+
  R(8,78,344,50,"ok")+T(180,99,"Any other place named in the",{s:13})+T(180,117,"Statutory Accident Benefits Schedule",{s:13})+
  R(8,140,54,34,"n")+T(35,162,"Port",{s:12})+R(298,140,54,34,"n")+T(325,162,"Port",{s:12})+
  `<path d="${wave}" class="lw-oap-ln"/><path d="M150 156 h60 l-9 13 h-42 z" class="lw-oap-r lw-oap-a"/><rect x="168" y="144" width="24" height="12" rx="2" class="lw-oap-r lw-oap-a"/>`+
  T(180,196,"and on a vessel between their ports",{s:12})+T(180,216,"All dollar limits are in Canadian funds",{b:1,s:12}))},
 autos(){
  const tile=(x,y,w,tone,a,b,c)=>R(x,y,w,58,tone)+T(x+w/2,y+21,a,{b:1,s:14})+T(x+w/2,y+38,b,{s:12,m:1})+(c?T(x+w/2,y+52,c,{s:12,m:1}):"");
  return svg(360,224,"The automobile can mean five things: a described automobile shown on your Certificate, a newly acquired automobile, a temporary substitute automobile, other automobiles driven by you or your spouse who lives with you, and trailers in certain circumstances.",
  T(180,16,"“The automobile” can mean any of these:",{b:1,s:14})+
  tile(8,28,168,"a","Described","shown on your","Certificate")+tile(184,28,168,"n","Newly acquired","see 2.2.1")+
  tile(8,94,168,"n","Temporary substitute","see 2.2.2")+tile(184,94,168,"n","Other automobiles","driven by you or your","live-in spouse (2.2.3)")+
  tile(8,160,344,"n","Trailers","in certain circumstances (2.2.5)"))},
 notice(){
  const rows=[["In person",10,5],["Registered mail",30,15],["Prepaid courier",10,5],["Electronic","10",5,"(if you consent)"]],k=6.2,x0=112;
  return svg(360,272,"Notice the insurer must give before cancelling. For non-payment (1.7.3): 10 days in person, 30 days by registered mail, 10 days by prepaid courier, 10 days electronically if you consent. For repeated non-payment or any other reason (1.7.4): 5, 15, 5 and 5 days.",
  R(4,6,14,14,"a")+T(24,18,"Non-payment (1.7.3)",{a:"start",s:12})+R(4,26,14,14,"warn")+T(24,38,"Repeat non-payment or other reason (1.7.4)",{a:"start",s:12})+
  rows.map((r,i)=>{const y=52+i*50,a=+r[1],b=r[2];return T(0,y+17,r[0],{a:"start",s:12,b:1})+(r[3]?T(0,y+33,r[3],{a:"start",s:11.5,m:1}):"")+
   R(x0,y+4,a*k,15,"a")+T(x0+a*k+4,y+16,a+" days",{a:"start",s:12,b:1})+R(x0,y+23,b*k,15,"warn")+T(x0+b*k+4,y+35,b+" days",{a:"start",s:12,b:1})}).join("")+
  T(180,262,"Registered mail: count from the 2nd day after mailing",{s:12,m:1}))},
 matrix(){
  const cols=["Liab.","AB","Unins.","DCPD","L or D"],rows=[
   [["New car:","replacement"],"FFFFc"],[["New car:","additional"],"FFFFc"],[["Temporary","substitute"],"yyyyc"],
   [["Other auto,","incl. rented"],"cyyyn"],[["Owned trailer","(not described)"],"ccccn"],[["Trailer you","don't own"],"cccnn"]];
  const cell={F:["14 d","ok"],y:["✓","ok"],c:["✓*","warn"],n:["✗","bad"]};
  return svg(360,330,"Which coverages extend from a described automobile to other automobiles. Newly acquired replacement or additional car: Liability, Accident Benefits, Uninsured Automobile and DCPD yes if you notify the insurer within 14 days of delivery; Loss or Damage yes, conditions apply. Temporary substitute: all yes, Loss or Damage with conditions. Any other auto including rented: Liability with conditions, Accident Benefits, Uninsured Automobile and DCPD yes, Loss or Damage no. Owned trailer not described: yes if used with a covered automobile, conditions apply; Loss or Damage no. Non-owned trailer: Liability, Accident Benefits and Uninsured Automobile yes if used with a covered automobile; DCPD and Loss or Damage no.",
  cols.map((c,i)=>T(144+i*48,26,c,{s:12,b:1})).join("")+
  rows.map((r,j)=>{const y=38+j*40;return T(0,y+17,r[0][0],{a:"start",s:12,b:1})+T(0,y+32,r[0][1],{a:"start",s:12,m:1})+
   [...r[1]].map((v,i)=>R(121+i*48,y+3,46,34,cell[v][1])+T(144+i*48,y+25,cell[v][0],{s:v==="F"?12:15,b:1})).join("")}).join("")+
  T(0,290,"14 d = yes, if you tell us within 14 days of delivery",{a:"start",s:12})+T(0,306,"(additional car: only if we insure all the cars you own)",{a:"start",s:12,m:1})+
  T(0,324,"✓* = yes, conditions apply    ✓ = yes    ✗ = no",{a:"start",s:12}))},
 newcar(){return svg(360,210,"Newly acquired automobile: from the day you take delivery you have 14 days to tell the insurer and pay any additional premium. A replacement gets the same coverage as the car it replaces; an additional car is covered only if the insurer insures all the cars you own. No extension if you sell cars as a business.",
  T(24,22,"You take delivery",{a:"start",s:12,b:1})+T(336,22,"Day 14",{a:"end",s:14,b:1,c:"a"})+
  L(30,44,330,44)+DOT(30,44,"ok")+DOT(330,44,"a")+[1,2,3,4,5,6,7,8,9,10,11,12,13].map(d=>L(30+d*300/14,39,30+d*300/14,49)).join("")+
  T(180,74,"Tell us and pay any extra premium",{s:13,b:1})+T(180,92,"by day 14 after delivery",{s:12,m:1})+
  R(8,108,168,64,"ok")+T(92,130,"Replacement",{b:1,s:14})+T(92,148,"same coverage as",{s:12})+T(92,163,"the car it replaces",{s:12})+
  R(184,108,168,64,"a")+T(268,130,"Additional",{b:1,s:14})+T(268,148,"only if we insure",{s:12})+T(268,163,"all the cars you own",{s:12})+
  T(180,198,"You sell cars as a business? No extension.",{s:12,c:"bad",b:1}))},
 split(){return svg(360,118,"Two policies, a car you don't own: the highest limit is 300,000 dollars. Policy A, limit 200,000, pays at most 2 fifths, 120,000 dollars. Policy B, limit 300,000, pays at most 3 fifths, 180,000 dollars.",
  T(180,18,"Highest limit $300,000, shared 2 : 3",{b:1,s:13})+R(20,32,128,42,"a")+T(84,52,"A: 2/5",{b:1,s:13})+T(84,67,"at most $120,000",{s:12})+
  R(150,32,190,42,"b")+T(245,52,"B: 3/5",{b:1,s:13})+T(245,67,"at most $180,000",{s:12})+
  T(180,96,"A's limit $200,000 ÷ total $500,000 = 2/5",{s:12,m:1})+T(180,112,"(the policy's own example)",{s:11.5,m:1}))},
 limit(){const k=320/600,m=20+500*k;return svg(360,190,"Policy example: the court orders 600,000 dollars in losses and 10,000 dollars in costs. Your limit is 500,000 dollars. The insurer pays the 10,000 dollars costs, 500,000 dollars of the judgment and the interest on it. You pay the other 100,000 dollars and its interest.",
  T(180,18,"Court orders $600,000 + $10,000 costs",{b:1,s:14})+
  R(20,30,500*k,40,"ok")+T(20+250*k,55,"Insurer: $500,000",{b:1,s:13})+R(m,30,100*k,40,"bad")+T(m+50*k,55,"You",{b:1,s:13})+
  L(m,26,m,78,1)+T(m-5,92,"↑ your limit",{a:"end",s:12,m:1})+T(m+4,92,"$100,000",{a:"start",s:13,b:1,c:"bad"})+
  R(20,104,320,34,"ok")+T(180,126,"+ $10,000 costs: insurer pays, on top",{s:13,b:1})+
  T(180,160,"Insurer: interest from judgment day on its part",{s:12})+T(180,180,"You: interest on your $100,000",{s:12}))},
 rented(){const box=(y,n,a,b)=>R(40,y,300,48,n===1?"a":"n")+`<circle cx="20" cy="${y+24}" r="15" class="lw-oap-r lw-oap-a"/>`+T(20,y+29,String(n),{b:1,s:14})+T(54,y+21,a,{a:"start",b:1,s:14})+T(54,y+39,b,{a:"start",s:12,m:1});
  return svg(360,214,"Rented automobile: if a liability claim can be made under more than one policy, the renter's policy responds first, the driver's policy next, and the owner's policy last. No insurer pays more than its own limit.",
  box(4,1,"Renter's policy","the person who rented the car")+ARROW(190,63)+T(206,66,"if used up",{a:"start",s:11.5,m:1})+
  box(70,2,"Driver's policy","the person driving it")+ARROW(190,129)+T(206,132,"if used up",{a:"start",s:11.5,m:1})+
  box(136,3,"Owner's policy","for example, the rental company")+T(180,206,"No insurer pays more than its own limit",{s:12,b:1}))},
 ab(){const std=["Medical","Rehabilitation","Attendant care"],opt=["Income replacement","Caregiver","Non-earner","Lost educational expenses","Expenses of visitors","Housekeeping, home maint.","Damage to personal items","Death","Funeral"];
  return svg(360,300,"Accident benefits in this policy. Standard: medical, rehabilitation and attendant care. Optional: income replacement, caregiver, non-earner, lost educational expenses, expenses of visitors, housekeeping and home maintenance, damage to personal items, death and funeral.",
  R(4,4,128,42,"ok")+T(68,22,"Standard",{b:1,s:14})+T(68,38,"in every policy",{s:11.5,m:1})+
  std.map((s,i)=>R(4,54+i*34,128,28,"ok")+T(68,73+i*34,s,{s:12,b:1})).join("")+
  R(140,4,216,42,"a")+T(248,22,"Optional",{b:1,s:14})+T(248,38,"you choose, in writing",{s:11.5,m:1})+
  opt.map((s,i)=>R(140,54+i*27,216,23,"n")+T(150,70+i*27,s,{a:"start",s:12})).join(""))},
 renewal(){const b=(y,tone,a,c)=>R(8,y,344,48,tone)+T(180,y+20,a,{b:1,s:13})+T(180,y+38,c,{s:12});
  return svg(360,196,"If your contract renews on or after July 1, 2026, the benefits in Parts 2, 4, 5 and 6 of the Statutory Accident Benefits Schedule as they were before that date continue as optional benefits in the amounts previously payable, unless you agree in writing to decline them or change what you pay.",
  b(4,"a","Your contract renews","on or after July 1, 2026")+ARROW(180,62)+
  b(70,"ok","Old Parts II, IV, V, VI benefits","continue as optional, same amounts")+ARROW(180,128)+
  b(136,"warn","…unless you agree in writing","to decline them or change what you pay"))},
 abtime(){return svg(360,154,"Applying for accident benefits: tell the insurer within 7 days of the accident. The insurer sends you an application. Send it back completed within 30 days of receiving it. If you miss a time limit for a good reason you may still get benefits, but payment may be delayed.",
  L(20,50,340,50)+DOT(20,50,"bad")+DOT(110,50,"a")+DOT(200,50,"n")+DOT(340,50,"a")+
  T(12,30,"Accident",{a:"start",s:12,b:1})+T(200,30,"Insurer sends you the application",{s:12})+
  T(110,78,"Tell us: 7 days",{s:12,b:1,c:"a"})+T(110,94,"after the accident",{s:11.5,m:1})+
  T(346,78,"Send it back: 30 days",{a:"end",s:12,b:1,c:"a"})+T(346,94,"after you receive it",{a:"end",s:11.5,m:1})+
  R(8,108,344,40,"warn")+T(180,125,"Late for a good reason? You may still get",{s:12})+T(180,141,"benefits, but payment may be delayed.",{s:12}))}
};

/* ---------- the data: Sections 1 to 4 ---------- */
const DATA=[
/* ===== SECTION 1 ===== */
{num:"1",title:SECTIONS[1],plain:"Section 1 applies to the whole policy: the contract, where you are covered, the key words, your duties, claims, cancelling, and what is never covered. Read it, and Section 2, before any coverage Section."},
{num:"1.1",title:"This Policy is Part of a Contract",exam:"med",
 plain:"Your car insurance is a contract between you and the insurer, made of <b>three documents</b>: your signed <b>Application</b>, your <b>Certificate of Automobile Insurance</b>, and <b>this policy</b> wording. The insurer gives you the coverages summed up on your Certificate, and you pay the premium.",
 remember:[["3 documents","Application + Certificate + policy = the contract","1.1"],["Premium shown","you have a coverage on a car only if the Certificate shows a premium for it, or shows it at no cost","1.1"]],
 quote:["You only have a particular coverage for a specific automobile if your Certificate of Automobile Insurance shows a premium for it or shows the coverage is provided at no cost.","1.1"],
 terms:{"Certificate of Automobile Insurance":"The written summary of your insurance: your name, your described cars, the coverages you bought, the premiums and the period of cover (s. 1.3).","premium":"The price you pay for the insurance."}},
{num:"1.2",title:"Where You Are Covered",exam:"high",
 plain:"You and other insured persons are covered for incidents in <b>Canada</b>, the <b>United States</b>, and any other place named in the Statutory Accident Benefits Schedule. You are also covered on a <b>vessel</b> (a ship) travelling between ports of those countries. Every dollar limit in the policy is in <b>Canadian dollars</b>.",
 remember:[["Canada + USA","plus places named in the Statutory Accident Benefits Schedule","1.2"],["Vessel","travelling between ports of those countries","1.2"],["C$","all dollar limits are in Canadian funds","1.2"]],
 quote:["All of the dollar limits described in this policy are in Canadian funds.","1.2"],
 fig:FIG.territory,figcap:"Where the policy covers you (s. 1.2). The boxes are not a map, only the list.",
 terms:{"Statutory Accident Benefits Schedule":"The rules under the Insurance Act (Ontario) that set out the accident benefits. Section 4 of the policy outlines them (s. 4.1)."}},
{num:"1.3",title:"Definitions",exam:"med",
 plain:"Some words have a special meaning in the policy. The big one: a <b>described automobile</b> is a car shown on your Certificate, but <b>the automobile</b> is wider. It can also be a newly acquired car, a temporary substitute, other cars you or your live-in spouse drive, and trailers in certain cases. A motorized snow vehicle counts as an automobile. <b>You</b> means the named insured; others the policy covers are <b>insured persons</b>.",
 remember:[["3 years","living together in a conjugal relationship continuously for at least 3 years = spouse","1.3"],["Parents","of a child, in a relationship of some permanence = spouse","1.3"],["You","= the named insured on the Certificate","1.3"]],
 quote:["When we refer to an automobile as described, we mean any automobile specifically shown on the Certificate of Automobile Insurance.","1.3"],
 fig:FIG.autos,figcap:"“The automobile” (s. 1.3), explained more in Section 2.",
 more:"<ul class=\"lw-oap-ul\">"+[
  ["<b>Automobile</b> includes a motorized snow vehicle. Regulations may add or leave out other kinds of vehicles.","1.3"],
  ["<b>Certificate of Automobile Insurance</b>: a written summary of your coverage: your name or organization, the described automobile(s), the coverages bought, the premiums, and the period the insurance is in effect.","1.3"],
  ["<b>Covered</b> means protected by insurance; <b>coverage</b> means what kinds of protection, and how much of each.","1.3"],
  ["<b>Direct loss or damage</b> is caused directly by a peril. Collision damage to a car is direct. Losing the use of the car while it is repaired is an <b>indirect</b> loss.","1.3"],
  ["<b>Excluded driver</b>: someone specifically not covered when driving the described, temporary substitute or newly acquired car. The only exception: the accident benefits the law requires for anyone injured in an automobile accident in Ontario.","1.3"],
  ["<b>Named insured</b>: the person or organization the Certificate is issued to.","1.3"],
  ["<b>Occupant</b>: a person in or on a car, or getting into, on, out of or off it. The driver is an occupant too.","1.3"],
  ["<b>Proof of loss form</b>: the formal statement about a loss you claim for. It gives the insurer what it needs to decide if the claim is reasonable and how much it owes.","1.3"],
  ["<b>Spouse</b>: two people who are married; or who entered a void or voidable marriage in good faith (on the part of the person claiming); or who have lived together in a conjugal relationship outside marriage continuously for at least three years, or in a relationship of some permanence as the natural or adoptive parents of a child.","1.3"],
  ["<b>You</b> and <b>your</b>: the named insured. <b>We</b>, <b>our</b>, <b>us</b>: the insurance company.","1.3"]].map(li).join("")+"</ul>",
 terms:{"motorized snow vehicle":"A snow vehicle with a motor. The policy counts it as an automobile (s. 1.3).","named insured":"The person or organization the Certificate is issued to (s. 1.3)."}},
{num:"1.4",title:"Your Responsibilities",exam:"high",
 plain:"By accepting the contract you agree to some duties. If you don't meet them, claims can be denied, except certain accident benefits. The one most people remember: <b>report any accident within 7 days</b>, whoever was at fault.",
 list:[["Tell the insurer promptly, in writing, of any significant change in your status as a driver, owner or lessee of a described car, and of any change that might raise the risk or affect its willingness to insure you at current rates.","1.4.1"],
  ["Promptly tell it of any change to what you said in your application, like added drivers or a change in how a described car is used.","1.4.1–1.4.2"],
  ["Tell it if you sell or transfer your interest in a described car, except a change of title by succession, death or bankruptcy proceedings.","1.4.1–1.4.2"],
  ["If you bought Loss or Damage: tell it of any new lien, mortgage or loan on a described car, and any other insurance against loss or damage.","1.4.3"],
  ["An accident with injury or property damage: report it to your agent, broker or insurer within 7 days, whoever is at fault. If you can't, as soon as possible after that.","1.4.4"],
  ["Don't drive, or let anyone drive, the automobile when not authorized by law.","1.4.5"],
  ["No races or speed tests, and no illegal trade or transportation.","1.4.6"],
  ["Let the insurer inspect the car and its equipment at all reasonable times.","1.4.7"]],
 remember:[["7 days","report any accident with injury or damage, whoever is at fault","1.4.4"],["In writing","significant changes, promptly","1.4.1"],["Denied","claims, if you fail your duties (not certain accident benefits)","1.4"]],
 quote:["you need to report it to your insurance agent, broker, or insurance company within seven days, regardless of who is at fault.","1.4.4"],
 terms:{"lien":"An interest someone else has in your car, often a lender's (s. 1.4.3).","lessee":"The person who leases (rents long-term) a car."}},
{num:"1.5",title:"Where to Make A Claim and Who May Make It",exam:"med",
 plain:"You or other insured persons must tell the insurer about a claim and prove it, <b>in person or by registered mail</b> to its chief agent or head office in Ontario. If you can't, for a good reason, someone may act for you. If you refuse or can't fill in a required document, anyone who is owed part of the insurance money may do it instead. A warning box reminds you that lying to an insurer is an offence.",
 remember:[["14 days","wilfully not telling the insurer of a material change in that time is an offence","1.5"],["$250,000","max fine, first offence (Insurance Act)","1.5"],["$500,000","max fine, any later conviction","1.5"],["10 years","max prison: false document (Criminal Code)","1.5"],["14 years","max prison: defrauding an insurer, over $5,000","1.5"],["2 years","max prison: the other fraud cases","1.5"]],
 quote:["You or other insured persons must notify us of a claim and provide proof of the claim.","1.5"],
 terms:{"registered mail":"Mail with a record that it was sent and delivered."}},
{num:"1.6",title:"Our Rights and Responsibilities",
 plain:"Three promises from the insurer: pay claims on time (1.6.1), fix a wrong rating class (1.6.2), and the monthly payment option (1.6.3)."},
{num:"1.6.1",title:"Payment of Claims",exam:"med",
 plain:"The insurer pays legitimate claims <b>within 60 days</b> of getting a proof of loss. Some accident benefit claims are paid sooner. If it refuses a claim, it tells the insured person <b>in writing</b> why.",
 remember:[["60 days","to pay a legitimate claim, after the proof of loss","1.6.1"],["In writing","the reasons, if a claim is refused","1.6.1"]],
 quote:["We will pay legitimate claims within 60 days of receiving a proof of loss.","1.6.1"],
 terms:{"proof of loss":"The formal statement about a loss you claim for (s. 1.3)."}},
{num:"1.6.2",title:"If You Have Been Incorrectly Classified and Your Premium is Wrong",
 plain:"Rating rules put you in a class that sets your premium. If you were put in the wrong class, the insurer fixes it. <b>Paid too much?</b> You get the extra back <b>with interest</b> for the time you were overcharged. <b>Paid too little?</b> You pay more, but only if the insurer tells you <b>within 60 days</b> of the policy's effective date, and with <b>no interest</b>.",
 remember:[["60 days","from the effective date: last chance to ask you for more premium","1.6.2"],["Interest","on a refund of overpaid premium; none on extra premium","1.6.2"]],
 quote:["We will not charge you interest on the additional premium.","1.6.2"],
 more:"<p>The interest rate is the Bank of Canada's bank rate on the first day of the last month of the quarter before the quarter you were misclassified in. A fraction is rounded up to the next whole number. <i class=\"lw-oap-s\">s. 1.6.2</i></p>"},
{num:"1.6.3",title:"Monthly Premium Payment Option",
 plain:"The law may let you pay your premium in equal monthly payments. If so, the insurer may charge interest at a rate the provincial government sets under the Insurance Act (Ontario).",
 quote:["The law may allow you to pay your premium in equal monthly payments.","1.6.3"]},
{num:"1.7",title:"Cancelling Your Insurance",exam:"high",
 plain:"You can cancel at any time. The insurer can cancel only for certain reasons, and only after written notice. How much notice depends on why, and how it is delivered. The picture compares them.",
 fig:FIG.notice,figcap:"Notice before the insurer cancels (s. 1.7.3 and 1.7.4)."},
{num:"1.7.1",title:"When You Cancel",exam:"high",
 plain:"You can cancel any time by telling the insurer. Your premium is then worked out on a <b>short rate</b> basis: what you owe includes the insurer's handling costs. Anything due to you is refunded as soon as possible. A minimum premium on your Certificate is not refunded.",
 remember:[["Short rate","you cancel: you also pay the insurer's handling costs","1.7.1"],["Minimum premium","on the Certificate: not refunded","1.7.1"]],
 quote:["You may cancel your insurance at any time by advising us.","1.7.1"],
 terms:{"short rate":"When you cancel: the premium you owe includes the insurer's handling costs (s. 1.7.1)."}},
{num:"1.7.2",title:"When We Cancel",exam:"high",
 plain:"In the policy's <b>first 60 days</b>, the insurer may cancel only for a reason it has filed with FSRA. <b>After 60 days</b>, only for one of four reasons (below). When the insurer cancels, you pay on a <b>proportionate</b> basis: only for the days you were covered. Half the period over means half the premium. A minimum premium on the Certificate is not refunded.",
 list:[["Non-payment of premium.","1.7.2"],["You gave false particulars of the automobile, to the insurer's prejudice.","1.7.2"],["You knowingly misrepresented, or failed to disclose, information you had to give in the application.","1.7.2"],["The risk has changed materially.","1.7.2"]],
 remember:[["Up to 60 days","only for a reason filed with FSRA","1.7.2"],["After 60 days","only these 4 reasons","1.7.2"],["Proportionate","insurer cancels: pay only for the days covered","1.7.2"]],
 quote:["Proportionate means you will pay for the actual number of days you were covered.","1.7.2"],
 more:"<p>If you paid more than you owe, the difference is refunded on cancellation. It may be delayed if your premium is being adjusted or the insurer is waiting for reports, but it is paid as soon as possible. <i class=\"lw-oap-s\">s. 1.7.2</i></p>",
 terms:{"FSRA":"The Financial Services Regulatory Authority of Ontario, the regulator.","prejudice":"Harm to the insurer's position."}},
{num:"1.7.3",title:"How We Can Cancel for Non-payment of Premium",exam:"high",
 plain:"For unpaid premium the insurer may send you a written notice. How long you get depends on delivery: <b>10 days</b> in person, <b>30 days</b> by registered mail to your last known address, <b>10 days</b> by prepaid courier, <b>10 days</b> electronically if you agreed to that. Pay what you owe plus an administration fee by <b>noon of the business day before the last day</b>, or the policy ends automatically at <b>12:01 a.m. on the last day</b>.",
 remember:[["10 days","in person, prepaid courier, or electronic","1.7.3"],["30 days","registered mail, counted from the 2nd day after mailing","1.7.3"],["Noon","of the business day before the last day: pay arrears + admin fee","1.7.3"],["12:01 a.m.","on the last day: cancelled if not paid","1.7.3"],["2 notices","already given this term? No third notice: cancel under 1.7.4","1.7.3"]],
 quote:["If you pay the arrears and the administration fee in time, then your policy will not be cancelled.","1.7.3"],
 more:"<ul class=\"lw-oap-ul\">"+[["Prepaid courier: the 10 days start the day after the day there is a record from the person who delivered it that it was delivered.","1.7.3"],["Electronic: the 10 days start the day after the insurer sends it.","1.7.3"]].map(li).join("")+"</ul>",
 terms:{"arrears":"The premium you owe and haven't paid."},
 quiz:{q:"Your insurer cancels for non-payment of premium (a first notice) and sends the notice by registered mail. How much notice must it give?",
  o:["5 days","10 days","15 days","30 days"],a:3,yes:"Right: 30 days.",no:"Not yet. Look at the bars again.",
  steps:["A first non-payment notice is <b>s. 1.7.3</b>.","By registered mail it is <b>30 days</b>, counted from the 2nd day after mailing.","In person, by prepaid courier or electronically it is 10 days. The 5 and 15 days are for s. 1.7.4."]}},
{num:"1.7.4",title:"How We Can Cancel for Repeated Non-payment or Other Reasons",exam:"med",
 plain:"After two earlier non-payment notices in the term, or for any other reason, the notice is shorter: <b>5 days</b> in person, <b>15 days</b> by registered mail, <b>5 days</b> by prepaid courier, <b>5 days</b> electronically if you consented. After two earlier notices, the insurer doesn't have to accept a late payment.",
 remember:[["5 days","in person, prepaid courier, or electronic","1.7.4"],["15 days","registered mail, from the 2nd day after mailing","1.7.4"],["No late payment","needs to be accepted after two earlier notices","1.7.4"]],
 quote:["we are under no obligation to accept a late payment or to keep the policy in force after the effective date of cancellation.","1.7.4"]},
{num:"1.8",title:"Who and What We Won't Cover",
 plain:"Five things the policy never covers (1.8.1 to 1.8.5). Most keep certain accident benefits. Other coverages, like Accident Benefits and Loss or Damage, have more limits in their own Sections.",
 quote:["Other restrictions apply to specific coverages, such as Accident Benefits and optional Loss or Damage coverages.","1.8"]},
{num:"1.8.1",title:"General Exclusion",exam:"high",
 plain:"Except for certain accident benefits, there is <b>no coverage</b> if the car carries <b>explosives or radioactive material</b>, or is used as a <b>taxicab, bus, sightseeing vehicle, or to carry paying passengers</b>. Some everyday things do <b>not</b> count as carrying paying passengers:",
 list:[["Giving someone a ride in return for a ride.","1.8.1"],["Sharing the cost of an occasional trip with the others in the car.","1.8.1"],["Carrying a domestic worker hired by you or your spouse.","1.8.1"],["Now and then taking children to or from school activities within the educational program.","1.8.1"],["Carrying current or possible clients and customers.","1.8.1"],["Paying volunteer drivers back for reasonable driving costs: gas, wear and tear, meals.","1.8.1"]],
 remember:[["Taxi, bus, paying passengers","no coverage (except certain accident benefits)","1.8.1"],["6","everyday cases that are NOT paying passengers","1.8.1"]],
 quote:["giving a ride to someone in return for a ride,","1.8.1"],
 quiz:{q:"Which of these leaves the driver with no coverage under the policy (except certain accident benefits)?",
  o:["Sharing the cost of an occasional trip with friends in the car","Using the car as a taxicab","Driving a current client to a meeting","A ride for a ride with a neighbour"],a:1,yes:"Right: a taxicab.",no:"Not yet. Three of these are on the policy's list of things that are not carrying paying passengers.",
  steps:["<b>s. 1.8.1</b>: no coverage if the car is used as a taxicab, bus, sightseeing vehicle or to carry paying passengers.","But sharing the cost of an occasional trip, carrying clients or customers, and a ride for a ride are <b>not</b> carrying paying passengers."]}},
{num:"1.8.2",title:"Excluded Drivers and Driving Without Permission",exam:"med",
 plain:"Except for certain accident benefits, there is no coverage, <b>even for passengers</b>, if the car is used by someone who has it <b>without the owner's consent</b>, or is driven by a named <b>excluded driver</b>. A person who willingly gets in knowing, or who ought reasonably to know, that the car is being used without the owner's consent is not covered either.",
 remember:[["Excluded driver","driving = no coverage, passengers included (except certain accident benefits)","1.8.2"],["No consent","from the owner = no coverage","1.8.2"]],
 quote:["Except for certain Accident Benefits coverage, there is no coverage (including coverage for occupants)","1.8.2"],
 terms:{"excluded driver":"Someone the policy names as not covered when driving the described, temporary substitute or newly acquired car (s. 1.3)."}},
{num:"1.8.3",title:"Rented or Leased Automobile",exam:"med",
 plain:"Except for certain accident benefits, no coverage if <b>you rent or lease your car to someone else</b>. Not counted as renting: an insured person uses the car for an employer's business and is paid for using it.",
 remember:[["Rent it out","no coverage (except certain accident benefits)","1.8.3"]],
 quote:["there is no coverage under this policy if the automobile is rented or leased by you to another.","1.8.3"]},
{num:"1.8.4",title:"Garage Workers Not Covered",exam:"med",
 plain:"People who <b>sell, repair, maintain, store, service or park</b> cars as a business are not covered by your policy while doing that business, unless they own the car involved or are the owner's partner or employee.",
 remember:[["Garage","business use: not covered, unless owner, partner or employee","1.8.4"]],
 quote:["No person who sells, repairs, maintains, stores, services, or parks automobiles as part of a business is covered by this policy while involved in conducting that business","1.8.4"]},
{num:"1.8.5",title:"Losses Due to War Activities Not Covered",
 plain:"Except for Liability Coverage, the policy does not cover loss, damage, injury or death caused by <b>war activities</b>: bombardment, invasion, civil war, insurrection, rebellion, revolution, coup, or armed forces in a war, declared or not.",
 remember:[["Liability","the only coverage that still applies to war activities","1.8.5"]],
 quote:["With the exception of Liability Coverage, this policy does not cover loss, damage, injury or death caused by war activities.","1.8.5"]},

/* ===== SECTION 2 ===== */
{num:"2",title:SECTIONS[2],plain:"Which cars your coverages apply to: the described car on your Certificate, and other kinds of cars, like a newly acquired car or a temporary substitute."},
{num:"2.1",title:"Described Automobile",exam:"high",
 plain:"A <b>described automobile</b> is any car or trailer shown on your Certificate. The Certificate shows which coverages you bought for each one: Liability, Accident Benefits, Uninsured Automobile, Direct Compensation – Property Damage (DCPD) and Loss or Damage.",
 remember:[["On the Certificate","= a described automobile","2.1"],["5","coverages a described car can have","2.1"]],
 quote:["A described automobile is any automobile or trailer specifically shown on your Certificate of Automobile Insurance.","2.1"],
 terms:{"DCPD":"Direct Compensation – Property Damage: your own insurer pays for damage to your car when someone else is responsible, in Ontario (Section 6)."}},
{num:"2.2",title:"Extending Your Insurance to Other Automobiles",exam:"high",
 plain:"If you pay for a coverage on a described car, that coverage may also apply to other kinds of cars. The policy's chart (the picture) is only a guide; the rules are in 2.2.1 to 2.2.5. One quick hook: Loss or Damage does <b>not</b> follow you into “any other auto”, rented ones included. For a new car or a temporary substitute it does, with conditions.",
 remember:[["14 days","new car: tell the insurer within 14 days of delivery","2.2"],["No","Loss or Damage for any other auto, rented included","2.2"]],
 quote:["This chart is only a guide.","2.2"],
 fig:FIG.matrix,figcap:"What coverage extends to other automobiles (the chart in s. 2.2). Trailers: see 2.2.5."},
{num:"2.2.1",title:"Newly Acquired Automobiles",exam:"high",
 plain:"A newly acquired car (or trailer) is one you get as owner that no other policy covers. A <b>replacement</b> gets the same coverage as the car it replaces. An <b>additional</b> car is covered only if the insurer insures <b>all the cars you own</b>, and your claim is under a coverage it gives all your other cars. Either way: tell the insurer <b>within 14 days of delivery</b> and pay any extra premium.",
 remember:[["14 days","from delivery: tell the insurer and pay any extra premium","2.2.1"],["All cars","an additional car is covered only if the insurer insures all you own","2.2.1"],["Car dealer","no extension if you sell cars as a business","2.2.1"]],
 quote:["Your newly acquired automobile(s) will be insured as long as you inform us within 14 days from the time of delivery and pay any additional premium required.","2.2.1"],
 fig:FIG.newcar,figcap:"The 14-day rule for a newly acquired automobile (s. 2.2.1).",
 more:"<p>The insurer may inspect the new car and its equipment at any reasonable time. <i class=\"lw-oap-s\">s. 2.2.1</i></p>",
 quiz:{q:"You buy a second car (an additional car). Your insurer insures every car you own. By when must you tell the insurer?",
  o:["Within 7 days of buying it","Within 14 days of delivery","Within 30 days of delivery","At the next renewal"],a:1,yes:"Right: within 14 days of delivery.",no:"Not yet. Look at the timeline.",
  steps:["<b>s. 2.2.1</b>: a newly acquired car is insured if you tell the insurer <b>within 14 days from delivery</b> and pay any extra premium.","For an additional car, the insurer must insure all the cars you own. Here it does."]}},
{num:"2.2.2",title:"Temporary Substitute Automobile",exam:"high",
 plain:"A car you use for a while because your described car is <b>out of service</b> (breakdown, repair, servicing, theft, sale or destruction), and no one insured by your policy is using the described car. The substitute's <b>owner's policy</b> covers it, but your policy may also cover it: Liability, Accident Benefits, Uninsured Automobile and DCPD, if you pay for them on the out-of-service car. Loss or Damage has special conditions in Section 7.",
 remember:[["Out of service","breakdown, repair, servicing, theft, sale or destruction","2.2.2"],["Not yours","can't be owned by you or anyone living in your home","2.2.2"],["Owner's policy","covers the substitute; yours may also","2.2.2"]],
 quote:["A temporary substitute automobile cannot be owned by you or by anyone living in the same dwelling as you.","2.2.2"]},
{num:"2.2.3",title:"Other Automobiles",exam:"high",
 plain:"Other cars are also covered when <b>you</b>, or <b>your spouse who lives with you</b>, drive them, for Liability, Accident Benefits, Uninsured Automobile and DCPD, if you pay for those on a described car. Conditions apply:",
 list:[["Neither the other car nor a described car has a GVWR over 4,500 kg.","2.2.3 (1)"],["The named insured is an individual, or two owners who are spouses of each other.","2.2.3 (2)"],["You or your spouse aren't driving it for a business of selling, repairing, maintaining, storing, servicing or parking cars.","2.2.3 (3)"],["It isn't carrying paying passengers or making commercial deliveries at the time.","2.2.3 (4)"],["Except for Accident Benefits: it isn't owned or regularly used by you or anyone in your home (renting 30 days or less isn't regular use), and isn't owned, hired or leased by your or a household member's employer. But if you drive one as an excluded driver on its own policy, yours still gives Liability and Uninsured Automobile.","2.2.3 (5)"],["A business named insured: the employee or partner given a described car for regular use, and their live-in spouse, are covered driving other cars, under similar conditions.","2.2.3 (6)"],["For DCPD, the other car can't be a described car on a motor vehicle liability policy.","2.2.3 (7)"]],
 remember:[["4,500 kg","GVWR limit, for both cars","2.2.3"],["30 days","renting for 30 days or less isn't regular use","2.2.3"],["Live-in spouse","is covered driving other cars too","2.2.3"]],
 quote:["Automobiles, other than a described automobile, are also covered when driven by you, or driven by your spouse who lives with you.","2.2.3"],
 terms:{"GVWR":"Gross vehicle weight rating: the manufacturer's weight rating for the vehicle. The limit here is 4,500 kg (s. 2.2.3)."},
 quiz:{q:"You have Liability on your described car. Which car would your policy NOT cover you for under \"other automobiles\" (s. 2.2.3)?",
  o:["A friend's car you borrow once","A car owned by your spouse who lives with you, insured elsewhere","A car you rent for 10 days","A neighbour's car you drive to help them out"],a:1,yes:"Right.",no:"Not yet. Who owns or regularly uses the car?",
  steps:["<b>s. 2.2.3 (5)</b>: except for Accident Benefits, the other car can't be one that you or anyone living in your home owns or regularly uses.","Your spouse lives with you and owns that car, so it is not an \"other automobile\".","Renting for 30 days or less is not regular use."]}},
{num:"2.2.4",title:"Other Automobiles that are Rented or Leased",exam:"med",
 plain:"Here renting and leasing mean the same. On top of 2.2.3, <b>Liability</b> covers a car you or your live-in spouse rent for <b>30 days or less</b>, but only for the renter's liability for the driver's negligence, and only if the driver isn't an excluded driver on your policy. The conditions are like 2.2.3, with one more: a rented vehicle <b>over 4,500 kg</b> is covered only for personal use (like moving home, travel or recreation) and only if rented for <b>7 days or less</b>.",
 remember:[["30 days","longest rental covered","2.2.4"],["7 days","rented vehicle over 4,500 kg: personal use only","2.2.4"]],
 quote:["when rented by you, or by your spouse who lives with you, for periods of not more than 30 days","2.2.4"],
 links:["rented-car"],
 terms:{"negligence":"Carelessness that causes harm to someone."}},
{num:"2.2.5",title:"Trailers",
 plain:"Any trailer used with the automobile has <b>Liability, Accident Benefits and Uninsured Automobile</b>. A trailer you own that isn't on your Certificate also gets <b>DCPD</b> if it is attached to (or, if not attached, normally used with) a vehicle with a GVWR of 4,500 kg or less, and isn't designed or used for living in, carrying passengers, or business.",
 remember:[["4,500 kg","owned trailer gets DCPD only with a vehicle this size or smaller","2.2.5"]],
 quote:["Any trailer used in connection with the automobile is insured for the following coverages:","2.2.5"]},
{num:"2.3",title:"When You Have Insured Two Or More Automobiles",
 plain:"Two cases: your cars on <b>one</b> policy (2.3.1), or on <b>separate</b> policies (2.3.2). The tricky part is an incident in a car you don't own."},
{num:"2.3.1",title:"Under the Same Policy",exam:"med",
 plain:"Several cars on one Certificate are treated as if each had its own policy, for claims from its use. But in a car you <b>don't own</b>, the most the insurer pays is the <b>highest limit</b> of any one car on the policy, not the total. The policy's example: limits of $300,000 and $500,000, so the most it pays is $500,000.",
 remember:[["Highest limit","in a car you don't own, never the total","2.3.1"],["$500,000","most paid with cars at $300,000 and $500,000","2.3.1"]],
 quote:["we will only pay up to the highest limit that applies to any one automobile described in this policy.","2.3.1"]},
{num:"2.3.2",title:"Under More Than One Policy",exam:"med",
 plain:"Cars on different policies: each car is covered by its own policy. In a car you <b>don't own</b>, each policy pays a share of the <b>highest limit</b>: its own limit divided by the total of all the limits. The policy's example: A $200,000 and B $300,000. A's share is 2/5, so A pays at most $120,000; B pays 3/5, at most $180,000.",
 remember:[["2/5","A's share: $200,000 ÷ $500,000","2.3.2"],["$120,000","most A pays: 2/5 × $300,000","2.3.2"],["$180,000","most B pays: 3/5 × $300,000","2.3.2"]],
 quote:["In no case will we pay more than this proportion of the highest limit.","2.3.2"],
 fig:FIG.split,figcap:"Sharing between two policies (the example in s. 2.3.2).",links:["two-policies"]},
{num:"2.4",title:"Trailers and Towing",plain:"How a car with trailers, and cars attached to each other, are counted."},
{num:"2.4.1",title:"Trailers",exam:"med",
 plain:"A car pulling trailers counts as <b>one automobile</b> for how much Liability, Accident Benefits and Uninsured Automobile pay. But for <b>deductibles</b>, and for what DCPD and Loss or Damage pay, each is a <b>separate</b> automobile.",
 remember:[["One","car + trailers: Liability, Accident Benefits, Uninsured Automobile","2.4.1"],["Separate","for deductibles, DCPD and Loss or Damage","2.4.1"]],
 quote:["An automobile pulling one or more trailers will be treated as a single automobile when determining how much we will pay under Liability, Accident Benefits and Uninsured Automobile Coverages.","2.4.1"],
 terms:{"deductibles":"The part of a loss you pay yourself before the insurer pays."}},
{num:"2.4.2",title:"Automobiles in Tow",
 plain:"When two or more cars owned by <b>different people</b> are attached to each other, each car's insurer pays <b>its own insured</b>, under DCPD and Loss or Damage.",
 quote:["the insurer of each automobile will compensate its insured for losses according to the terms of the Direct Compensation - Property Damage and Loss or Damage Coverages","2.4.2"]},
{num:"2.5",title:"Inspection",
 plain:"The insurer may inspect the car at any reasonable time. If you don't cooperate with reasonable arrangements for it, your optional <b>Loss or Damage</b> coverages (Section 7) may be cancelled and claims under them denied.",
 remember:[["Section 7","what you can lose if you refuse an inspection","2.5"]],
 quote:["We may inspect the automobile at any reasonable time.","2.5"]},

/* ===== SECTION 3 ===== */
{num:"3",title:SECTIONS[3],plain:"Pays others when you or other insured persons are at fault: their injury or death, or damage to their property. Required by law.",links:["who-pays-what"]},
{num:"3.1",title:"Introduction",
 plain:"Liability covers what the law holds you or other insured persons <b>responsible for</b> when others are injured or suffer losses in a car incident. It pays <b>others</b>, not you.",
 quote:["This Section of your policy provides coverage for amounts that the law holds you or other insured persons responsible for bodily injuries or losses others suffer in an automobile incident.","3.1"]},
{num:"3.2",title:"Who is Covered",exam:"high",
 plain:"<b>You</b>, and <b>anyone else who has your described car with your consent</b>, when they use or drive it. Those people become insured persons. Your Liability also follows you into some other cars (Section 2).",
 remember:[["Your consent","anyone using your car with it is an insured person","3.2"]],
 quote:["You are covered when you, or anyone else in possession of a described automobile with your consent, uses or operates it.","3.2"]},
{num:"3.3",title:"What We Cover",exam:"high",
 plain:"When you or other insured persons are legally responsible for <b>injuring or killing others</b>, or <b>damaging their property</b>, from owning, leasing or driving the automobile, or renting another car, the insurer pays what the law requires, <b>up to the policy limits</b>. It also pays back anyone covered for the cost of <b>immediate medical aid</b> for someone hurt. It investigates and may settle for you.",
 remember:[["Up to the limit","on your Certificate","3.3"],["Medical aid","immediate aid costs are paid back","3.3"]],
 quote:["we will make any payment on your or other insured persons' behalf that the law requires, up to the limits of the policy.","3.3"]},
{num:"3.3.1",title:"If Someone Sues You",exam:"med",
 plain:"You <b>irrevocably</b> let the insurer act for you in lawsuits in Canada, the US or other places named in the SABS. It <b>defends you and pays the defence</b>, investigation included, and the legal costs the court orders against you in that lawsuit, plus <b>post-judgment interest</b> on the part of the judgment within your limits. It may settle out of court. Sued for more than your limits? You may hire your own lawyer, at your own cost.",
 remember:[["Defence","paid by the insurer, on top of the limit","3.3.1, 3.3.2"],["Own lawyer","your cost, if you're sued for more than your limit","3.3.1"]],
 quote:["we will provide a defence and cover the costs of that defence, including investigation costs.","3.3.1"],
 terms:{"irrevocably":"For good: you can't take it back.","post-judgment interest":"Interest owed from the day of the court's judgment (s. 3.3.2 example)."}},
{num:"3.3.2",title:"How Much We Will Pay",exam:"high",
 plain:"The most the insurer pays for you and all other insured persons in <b>any one incident</b> is the limit on your Certificate. Legal costs and post-judgment interest are paid <b>on top</b>. Anything over the limit is yours to pay.",
 remember:[["$500,000","limit in the policy's example; judgment $600,000","3.3.2"],["$100,000","you pay the rest, plus its interest","3.3.2"],["$10,000","court costs: the insurer pays, on top","3.3.2"]],
 quote:["You will be responsible for the remaining $100,000 of the judgment and any interest owed on that.","3.3.2"],
 fig:FIG.limit,figcap:"The policy's own example (s. 3.3.2).",
 quiz:{q:"Your Liability limit is $500,000. A court orders you to pay $600,000 for losses plus $10,000 in costs. How much of the $600,000 do you pay yourself?",
  o:["$0","$10,000","$100,000","$110,000"],a:2,yes:"Right: $100,000, plus the interest on it.",no:"Not yet. Look at the bar.",
  steps:["<b>s. 3.3.2</b>: the insurer pays up to your limit, <b>$500,000</b>, plus costs and post-judgment interest on top.","$600,000 − $500,000 = <b>$100,000</b> is yours, plus interest on that part.","The $10,000 costs are paid by the insurer."]}},
{num:"3.3.3",title:"Outside Ontario",exam:"high",
 plain:"If you have an incident in a covered place whose <b>minimum</b> liability is <b>higher</b> than your limit, the insurer pays up to that higher amount. It also won't use a defence it couldn't use if the policy had been issued there. The policy's example: you carry $200,000, the province's minimum is $500,000, so it pays up to $500,000.",
 remember:[["$200,000 → $500,000","the higher local minimum applies","3.3.3"]],
 quote:["we will honour the higher amount.","3.3.3"]},
{num:"3.3.4",title:"If There is More Than One Named Insured Under This Policy",exam:"med",
 plain:"When the policy names more than one insured, they are protected for <b>claims against each other</b>, as if each had a separate policy. But the total paid (beyond legal costs and post-judgment interest) <b>can't exceed the limit</b> on the Certificate. The policy's example: a van, $500,000 limit; awards of $300,000 and $500,000, so at most $500,000 in total.",
 remember:[["One limit","shared, even when named insureds sue each other","3.3.4"],["$500,000","total for awards of $300,000 + $500,000","3.3.4"]],
 quote:["we will act as if a separate policy was issued to each named insured.","3.3.4"],
 links:["one-policy-two-names"]},
{num:"3.3.5",title:"Rented and Leased Automobiles",exam:"med",
 plain:"Covers people who rent a car, for liability from the driver's negligence. When a claim could fall on several policies, they pay <b>in order</b>: 1 the <b>renter's</b>, 2 the <b>driver's</b>, 3 the <b>owner's</b>. No insurer pays more than its limit. Your insurer only defends you, your live-in spouse, and the people in 2.2.3 (6) and 2.2.4 (6).",
 remember:[["1 · 2 · 3","renter, then driver, then owner","3.3.5"]],
 quote:["If insurance is available to the person who rented the automobile, the policy providing that insurance responds first.","3.3.5"],
 fig:FIG.rented,figcap:"The order the policies pay in (s. 3.3.5).",links:["rented-car"],
 more:"<p>The policy's two examples (you rent and a friend drives; a friend rents and you drive) only illustrate section 277 of the Insurance Act (Ontario). If they differ, section 277 prevails. <i class=\"lw-oap-s\">s. 3.3.5</i></p>",
 quiz:{q:"You rent a car and your friend drives it. Your friend causes an accident in Ontario. Whose policy responds first to the liability claims?",
  o:["The rental company's","Your friend's (the driver)","Yours (the renter)","All three pay equal amounts"],a:2,yes:"Right: the renter's policy, yours.",no:"Not yet. Look at the 1-2-3 order.",
  steps:["<b>s. 3.3.5</b>: the renter's policy responds first, then the driver's, then the owner's.","You rented the car, so your policy is first. Your friend's is next; the rental company's is last."]}},
{num:"3.4",title:"Your and Other Insured Persons' Responsibilities",exam:"med",
 plain:"You and other insured persons agree to these duties. And if the law makes the insurer pay something it doesn't owe under the policy, you must <b>pay it back</b> when asked.",
 list:[["Tell the insurer in writing within 7 days of any incident with loss or damage to persons or property (if incapacity stops you, as soon as possible after), with full details.","3.4"],["If asked, give a statutory declaration that the claim came from using or operating the car, and that you were using, operating or responsible for it.","3.4"],["Help get information and evidence, witnesses included, and cooperate in lawsuits, but not with money.","3.4"],["Send at once everything in writing about the claim, legal documents included.","3.4"],["Don't take on liability or settle, except at your own cost, and don't interfere in the lawsuit or the insurer's settlement talks.","3.4"]],
 remember:[["7 days","written notice of any incident","3.4"],["Pay back","payments the law forced on the insurer","3.4"]],
 quote:["to notify us in writing within seven days of any incident involving loss or damage to persons or property","3.4"],
 terms:{"statutory declaration":"A formal written statement that you declare to be true."}},
{num:"3.5",title:"Other Limitations On Your Coverage",plain:"Three more things Liability won't pay, or pays only a little."},
{num:"3.5.1",title:"Property Not Covered",exam:"med",
 plain:"Liability doesn't pay for damage to <b>property carried in or on the car</b>, or to other property that you or other insured persons own, rent, or have in your care, custody or control. It pays <b>others</b>.",
 remember:[["Your own things","and what the car carries: not covered by Liability","3.5.1"]],
 quote:["we won't cover claims for damage to property carried in or upon the automobile","3.5.1"],
 terms:{"care, custody or control":"Property you are looking after or in charge of, even if someone else owns it."}},
{num:"3.5.2",title:"Contamination of Property",
 plain:"No coverage for claims from <b>contamination</b> of property carried in the car.",
 quote:["we won't cover claims arising from contamination of property carried in the automobile.","3.5.2"]},
{num:"3.5.3",title:"Nuclear Hazards",
 plain:"Nuclear energy hazards are the dangerous properties of substances described under the Nuclear Safety and Control Act (Canada). If one causes the loss, the insurer pays <b>up to $200,000</b>, only if you are covered for a nuclear hazard under this policy <b>and</b> also insured under a nuclear energy hazard liability policy, and only <b>after</b> that policy's limits are paid out.",
 remember:[["$200,000","nuclear hazard, after the nuclear policy pays out","3.5.3"]],
 quote:["We will only pay after the limits of that policy have been paid out.","3.5.3"]},

/* ===== SECTION 4 ===== */
{num:"4",title:SECTIONS[4],plain:"Benefits if you are injured in an accident, whoever caused it. Required by law.",links:["who-pays-what"]},
{num:"4.1",title:"Accident Benefits – Standard and Optional",exam:"high",
 plain:"The details are in the <b>Statutory Accident Benefits Schedule</b> (SABS) under the Insurance Act (Ontario). If this Section and the SABS read differently, <b>the SABS wins</b>. Your insurer must tell you and other insured persons about the benefits available. In this policy, <b>three benefits are standard</b>; the rest are <b>optional</b>.",
 remember:[["SABS wins","over this Section's wording","4.1"],["3 standard","medical, rehabilitation, attendant care","4.1.1"]],
 quote:["the Statutory Accident Benefits Schedule prevails.","4.1"],
 fig:FIG.ab,figcap:"Standard and optional accident benefits in this policy (s. 4.1.1 and 4.1.2)."},
{num:"4.1.1",title:"Standard Accident Benefits",exam:"high",
 plain:"The standard benefits are <b>Medical</b>, <b>Rehabilitation</b> and <b>Attendant Care</b>. Attendant care helps pay for an aide or attendant, including transport for the aide to go with the injured person to and from treatment. Who is insured: as SABS s. 3(1) defines, plus anyone hurt or killed in an accident involving the automobile who isn't a named insured (or a named insured's spouse or dependant) on another policy, and isn't covered by the policy of a car they were in or that hit them.",
 remember:[["3","standard benefits: medical, rehabilitation, attendant care","4.1.1"]],
 quote:["This benefit may pay for some medical expenses incurred when you or other insured persons are injured.","4.1.1"],
 terms:{"dependant":"A person who relies on someone else for support."},
 quiz:{q:"Under this policy, which accident benefit is a standard benefit?",
  o:["Income Replacement Benefit","Medical Benefit","Death Benefit","Non-Earner Benefit"],a:1,yes:"Right: the Medical Benefit.",no:"Not yet. Look at the green column.",
  steps:["<b>s. 4.1.1</b>: the standard benefits are Medical, Rehabilitation and Attendant Care.","Income Replacement, Non-Earner and Death are on the optional list, <b>s. 4.1.2</b>."]}},
{num:"4.1.2",title:"Optional Benefits",exam:"high",
 plain:"Optional benefits are for the named insured, their spouse, the dependants of both, and the drivers listed on the policy. If your contract <b>renews on or after July 1, 2026</b>, the benefits in SABS Parts II, IV, V and VI as they were before that date <b>carry on as optional benefits</b> at the old amounts, unless you agree <b>in writing</b> to decline them or change what you pay. On or after July 1, 2026 you can agree in writing to change any of them.",
 list:[["Income Replacement: lost income.","4.1.2"],["Caregiver: some expenses if the injured person can't go on as the main caregiver for someone in the household who needs care.","4.1.2"],["Non-Earner: if the person is completely unable to carry on a normal life and doesn't qualify for Income Replacement or Caregiver.","4.1.2"],["Lost Educational Expenses: if enrolled and unable to continue elementary, secondary, post-secondary or continuing education because of the accident.","4.1.2"],["Expenses of Visitors: reasonable and necessary expenses of visitors, if the person has an impairment from the accident.","4.1.2"],["Housekeeping and Home Maintenance: if the person substantially can't do the housekeeping and home maintenance they did before.","4.1.2"],["Damage to Personal Items: clothing, prescription eyewear, dentures, hearing aids, prostheses and other medical or dental devices lost or damaged in the accident.","4.1.2"],["Death Benefit: money to some family members of a person who is killed.","4.1.2"],["Funeral Benefit: some funeral expenses.","4.1.2"],["You may also buy: supplementary medical, rehabilitation and attendant care; an indexation benefit; a dependant care benefit; and an optional benefit approved by FSRA's Chief Executive Officer.","4.1.2"]],
 remember:[["July 1, 2026","renewal: old benefits continue as optional unless you agree in writing","4.1.2"],["Parts II, IV, V, VI","the SABS parts whose old benefits carry on","4.1.2"],["In writing","to decline or change optional benefits","4.1.2"]],
 quote:["unless you agree with us in writing to decline these benefits or to make changes to the amount you pay with respect to a benefit.","4.1.2"],
 fig:FIG.renewal,figcap:"The July 1, 2026 renewal rule (s. 4.1.2).",law:"fsra"},
{num:"4.2",title:"How to Apply for Benefits",plain:"The time limits for claiming (4.2.1) and choosing one weekly benefit (4.2.2)."},
{num:"4.2.1",title:"Applying for Benefits - Procedures and Time Limits",exam:"high",
 plain:"Tell the insurer <b>within 7 days</b> of the accident (or as soon as possible after). It sends you an application. Send it back completed <b>within 30 days of receiving it</b>. Miss a time limit for a good reason and you may still get benefits, but payment may be delayed. The insurer also has deadlines to pay (the chips).",
 remember:[["7 days","tell the insurer after the accident","4.2.1"],["30 days","return the application after you receive it","4.2.1"],["10 business days","Attendant Care: after the Assessment of Attendant Care Needs form","4.2.1"],["10 business days","Income Replacement, Non-Earner, Caregiver, Housekeeping: after the complete application, if bought","4.2.1"],["30 days","Death, Funeral, Lost Educational, Visitors, Personal Items: after the complete application, if bought (OAP 1-EN.5)","4.2.1"]],
 quote:["Anyone applying for Accident Benefits must tell us within 7 days of the accident or as soon after that as possible.","4.2.1"],
 fig:FIG.abtime,figcap:"Your two time limits (s. 4.2.1).",
 more:"<ul class=\"lw-oap-ul\">"+[["For Medical or Rehabilitation, your doctor or another regulated health professional, a social worker included, sends a treatment and assessment plan or other forms.","4.2.1"],["The insurer can ask you to go for an independent assessment of your needs.","4.2.1"],["It can ask for more information, like a statutory declaration about what happened or proof of identity, and for an examination under oath, with reasonable notice, at a convenient time and place. If you don't take part, benefits may be delayed or suspended.","4.2.1"],["Injuries within guidelines issued by FSRA's Chief Executive Officer may get some treatment without the insurer's prior approval, before a completed application.","4.2.1"]].map(li).join("")+"</ul>",
 terms:{"examination under oath":"Answering the insurer's questions under oath about your claim."},
 quiz:{q:"After an accident, by when must you tell the insurer, and by when must you send back the completed application for accident benefits?",
  o:["7 days after the accident; 30 days after you receive the application","14 days after the accident; 30 days after the accident","7 days after the accident; 60 days after you receive the application","30 days after the accident; 90 days after the accident"],a:0,yes:"Right: 7 days, then 30 days.",no:"Not yet. Look at the timeline.",
  steps:["<b>s. 4.2.1</b>: tell the insurer within <b>7 days</b> of the accident, or as soon as possible after.","Send the completed application within <b>30 days of receiving it</b>.","Late for a good reason? You may still get benefits, but payment may be delayed."]}},
{num:"4.2.2",title:"Choosing Which Benefit to Receive",exam:"med",
 plain:"If you qualify for more than one <b>weekly</b> benefit you bought (Income Replacement, Non-Earner or Caregiver), the insurer tells you to choose one. You have <b>30 days</b> to choose.",
 remember:[["30 days","to choose one weekly benefit","4.2.2"]],
 quote:["You or other insured persons will have 30 days to make your choice.","4.2.2"]},
{num:"4.3",title:"Limitations on Your Coverage",exam:"med",
 plain:"Even if you bought them, <b>no</b> Income Replacement, Non-Earner, Lost Educational Expenses, Expenses of Visitors or Housekeeping and Home Maintenance benefits for a person who:",
 list:[["knew, or should reasonably have known, they were driving without insurance;","4.3"],["was driving while not authorized by law to drive;","4.3"],["was driving a car they were specifically excluded from driving under this policy;","4.3"],["knowingly drove, or should reasonably have known the car was driven, without the owner's consent;","4.3"],["made, or knew about, a material misrepresentation that led the insurer to issue the policy;","4.3"],["intentionally didn't tell the insurer of significant changes, as 1.4.1 requires; or","4.3"],["was convicted of a criminal offence involving operating a car.","4.3"]],
 remember:[["7","situations that cut off these optional benefits","4.3"],["5","benefits cut off: Income Replacement, Non-Earner, Lost Educational, Visitors, Housekeeping","4.3"]],
 quote:["were convicted of a criminal offence involving the operation of an automobile.","4.3"],
 terms:{"material misrepresentation":"A false statement important enough to change the insurer's decision."}}
];
function li(x){return `<li>${x[0]} <i class="lw-oap-s">s. ${esc(x[1])}</i></li>`}

/* ---------- the registry other files can add to ---------- */
const prev=window.OAPR,roots=[];
const OAPR={sections:[],SECTIONS,idOf,
 add(list){(Array.isArray(list)?list:[list]).forEach(e=>{if(!e||e.num==null)return;e.num=String(e.num);
   const i=this.sections.findIndex(x=>x.num===e.num);if(i>=0)this.sections[i]=e;else this.sections.push(e)});
   this.sections.sort(cmp);roots.forEach(draw);return this},
 get(num){return this.sections.find(x=>x.num===String(num))}};
window.OAPR=OAPR;
OAPR.add(DATA);
if(prev&&Array.isArray(prev.sections))OAPR.add(prev.sections.filter(x=>!DATA.some(d=>d.num===String(x.num))));

/* ---------- styles (only lw-oap- classes; the shared lw* classes come from laws.css) ---------- */
const CSS=`
.lw-oap-part{border:1px solid var(--line);border-radius:12px;background:var(--card);margin-top:10px;padding:0 12px}
.lw-oap-part>summary{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;min-height:48px;margin:0 -12px;padding:10px 14px;cursor:pointer;list-style:none;font:700 16px var(--display)}
.lw-oap-part>summary::-webkit-details-marker{display:none}
.lw-oap-part>summary::after{content:"Open \\25BE";margin-left:auto;font:600 13px var(--body);color:var(--accent)}
.lw-oap-part[open]>summary::after{content:"Close \\25B4"}
.lw-oap-part[open]{padding-bottom:12px} .lw-oap-ps{font:600 12px var(--mono);text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.lw-oap-pc{font:600 13px var(--body);color:var(--muted)} .lw-oap-pc.done{color:var(--ok)}
.lw-oap-part>summary:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;border-radius:12px}
.lwsec.read h3 .lwsn::after{content:" \\2713";color:var(--ok)}
.lw-continue{margin:0 0 12px} .lw-continue a{display:inline-flex;align-items:center;min-height:44px;padding:6px 14px;border:1px solid var(--accent);border-radius:999px;color:var(--accent);font:600 15px var(--body);text-decoration:none;background:var(--card)}
.lw-oap-root{display:flex;flex-direction:column;gap:14px;min-width:0;padding-bottom:8px}
.lw-oap-root .lwsec,.lw-oap-band{scroll-margin-top:calc(var(--navh,110px) + 10px);min-width:0;overflow-wrap:anywhere}
.lw-oap-root h3:focus{outline:none}.lw-oap-root h3:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:4px}
.lw-oap-band{border-left:6px solid var(--accent);background:var(--accent-soft);border-radius:10px;padding:10px 14px;margin-top:8px}
.lw-oap-band[data-s="2"]{border-left-color:var(--c-hab)}.lw-oap-band[data-s="3"]{border-left-color:var(--c-auto)}.lw-oap-band[data-s="4"]{border-left-color:var(--c-com)}
.lw-oap-band[data-s="5"]{border-left-color:var(--ok)}.lw-oap-band[data-s="6"]{border-left-color:var(--warn)}.lw-oap-band[data-s="7"]{border-left-color:var(--bad)}.lw-oap-band[data-s="8"]{border-left-color:var(--muted)}
.lw-oap-band h3{margin:0 0 4px;font-family:var(--display)}.lw-oap-band p{margin:0}
.lw-oap-kick{display:block;font:600 12px/1.3 var(--body);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.lw-oap-root .lwfig{margin:12px 0}
.lw-oap-svg{display:block;width:100%;max-width:520px;height:auto;margin:0 auto}
.lw-oap-t{fill:var(--ink);font-family:var(--body)}.lw-oap-tb{font-weight:700}.lw-oap-tm{fill:var(--muted)}
.lw-oap-tc-a{fill:var(--accent)}.lw-oap-tc-bad{fill:var(--bad)}
.lw-oap-r{fill:var(--card);stroke:var(--line);stroke-width:1.5}
.lw-oap-a{fill:var(--accent-soft);stroke:var(--accent)}.lw-oap-b{fill:var(--card);stroke:var(--c-auto);stroke-width:2.5}
.lw-oap-ok{fill:var(--ok-soft);stroke:var(--ok)}.lw-oap-bad{fill:var(--bad-soft);stroke:var(--bad)}.lw-oap-warn{fill:var(--warn-soft);stroke:var(--warn)}
.lw-oap-ln{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round}
.lw-oap-ul{margin:6px 0;padding-left:1.2em}.lw-oap-ul li{margin:4px 0}
.lw-oap-s{color:var(--muted);font-style:normal;font-size:.85em;white-space:nowrap}
.lw-oap-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.lw-oap-row .btn,.lw-oap-pn .btn,.lw-oap-tg{min-height:44px}
.lw-oap-pn{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;margin-top:12px;border-top:1px solid var(--line);padding-top:10px}
.lw-oap-tip{display:block;margin:4px 0;padding:6px 10px;border-radius:8px;background:var(--accent-soft);font-size:.92em}
.lw-oap-toc details{border-top:1px solid var(--line)}.lw-oap-toc details:first-of-type{border-top:0}
.lw-oap-toc summary{min-height:44px;display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:600}
.lw-oap-toc ul{list-style:none;margin:0 0 8px;padding:0}
.lw-oap-toc a{display:flex;align-items:center;min-height:40px;padding:2px 6px;color:var(--ink);text-decoration:none;border-radius:6px}
.lw-oap-toc a:hover,.lw-oap-toc a:focus-visible{background:var(--accent-soft)}
.lw-oap-toc a.lw-oap-sub{padding-left:22px;font-size:.95em}
.lw-oap-soon{display:flex;align-items:center;min-height:40px;color:var(--muted);opacity:.75;border-top:1px solid var(--line)}
.lw-oap-q{margin-top:10px}
`;
function css(){cont();if(document.getElementById("lw-oap-css"))return;const s=document.createElement("style");s.id="lw-oap-css";s.textContent=CSS;document.head.appendChild(s)}

/* ---------- rendering ---------- */
const explainerTitle=id=>{try{const x=typeof EXPLAINERS!=="undefined"&&EXPLAINERS.find(e=>e.id===id);return x?x.title:null}catch(e){return null}};
const linkBtns=ids=>(ids||[]).map(id=>{const t=explainerTitle(id);return t?`<button type="button" class="btn ghost" data-open-explainer="${esc(id)}" aria-label="See it as a picture: ${esc(t)}">See it as a picture</button>`:""}).join("");
const secOf=num=>String(num).split(".")[0];

function addTerms(scope,terms){
  Object.keys(terms||{}).forEach(word=>{
    const re=new RegExp("\\b"+word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i");
    for(const host of scope){if(!host)continue;
      const w=document.createTreeWalker(host,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(".lwterm,.lw-oap-s,button,a")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
      let n,done=false;
      while((n=w.nextNode())){const m=re.exec(n.data);if(!m)continue;
        const after=n.splitText(m.index);after.splitText(m[0].length);
        const b=document.createElement("button");b.type="button";b.className="lwterm";b.dataset.tip=terms[word];b.textContent=after.data;after.replaceWith(b);done=true;break}
      if(done)break}});
}

function card(e,i,flat){
  const a=document.createElement("article");a.className="lwsec";a.id=idOf(e.num);a.dataset.sec=e.num;
  const exam=e.exam?`<span class="lwexam" data-l="${e.exam==="high"?"high":"med"}">${e.exam==="high"?"Exam favourite":"Often on the exam"}</span>`:"";
  let h=`<h3 tabindex="-1"><span class="lwsn">${esc(e.num)}</span> ${esc(e.title)} ${exam}</h3>`;
  h+=`<div class="lw-oap-pw"><p class="lwplain">${e.plain||""}</p>${e.list?`<ul class="lw-oap-ul">${e.list.map(li).join("")}</ul>`:""}</div>`;
  if(e.quote)h+=`<blockquote class="lwquote" hidden>${esc(e.quote[0])}<cite>s. ${esc(e.quote[1])}</cite></blockquote><button type="button" class="btn ghost lw-oap-tg" aria-label="Show the policy wording for ${esc(e.num)}">Show the policy wording</button>`;
  if(e.remember&&e.remember.length)h+=`<div class="lwrem" aria-label="Remember">${e.remember.map(r=>`<span class="lwchip"><b>${esc(r[0])}</b> ${esc(r[1])} <i>s. ${esc(r[2])}</i></span>`).join(" ")}</div>`;
  a.innerHTML=h;
  if(typeof e.fig==="function"){try{const el=e.fig();if(el){let f=el;if(el.tagName!=="FIGURE"){f=document.createElement("figure");f.className="lwfig";f.appendChild(el);
    if(e.figcap){const c=document.createElement("figcaption");c.textContent=e.figcap;f.appendChild(c)}}a.appendChild(f)}}catch(err){console.error(err)}}
  if(e.more){const d=document.createElement("details");d.className="lwmore";d.innerHTML=`<summary>More detail</summary>${e.more}`;a.appendChild(d)}
  const lb=linkBtns(e.links)+(e.law&&window.LAWS&&LAWS.items&&LAWS.items[e.law]?`<a href="#" class="btn ghost" data-open-law="${esc(e.law)}">Open: ${esc(LAWS.items[e.law].title)}</a>`:"");
  if(lb){const r=document.createElement("div");r.className="lw-oap-row";r.innerHTML=lb;a.appendChild(r)}
  if(e.quiz&&window.XPL&&XPL.quiz){const q=document.createElement("div");q.className="lw-oap-q";a.appendChild(q);try{XPL.quiz(q,e.quiz)}catch(err){console.error(err)}}
  addTerms([a.querySelector(".lw-oap-pw"),a.querySelector(".lwmore")],e.terms);
  const p=flat[i-1],n=flat[i+1],pn=document.createElement("div");pn.className="lw-oap-pn";
  pn.innerHTML=(p?`<button type="button" class="btn ghost" data-oap-go="${idOf(p.num)}" aria-label="Previous section: ${esc(p.num+" "+p.title)}">‹ ${esc(p.num)}</button>`:"<span></span>")+
    `<button type="button" class="btn ghost" data-oap-go="lw-oap-toc" aria-label="Back to the contents">Contents</button>`+
    (n?`<button type="button" class="btn ghost" data-oap-go="${idOf(n.num)}" aria-label="Next section: ${esc(n.num+" "+n.title)}">${esc(n.num)} ›</button>`:"<span></span>");
  a.appendChild(pn);
  return a}

function band(e){
  const s=document.createElement("section");s.className="lw-oap-band";s.id=idOf(e.num);s.dataset.s=e.num;s.dataset.sec=e.num;
  s.innerHTML=`<span class="lw-oap-kick">Section ${esc(e.num)}</span><h3 tabindex="-1">${esc(e.title)}</h3><p>${e.plain||""}</p>${e.links?`<div class="lw-oap-row">${linkBtns(e.links)}</div>`:""}`;
  return s}

function toc(){
  const nav=document.createElement("nav");nav.className="lwtoc lw-oap-toc";nav.id="lw-oap-toc";nav.setAttribute("aria-label","Contents of OAP 1");nav.tabIndex=-1;
  let h="<h3>Contents</h3>";
  for(let s=1;s<=8;s++){const list=OAPR.sections.filter(e=>secOf(e.num)===String(s));
    if(!list.length){h+=`<p class="lw-oap-soon">Section ${s} · ${esc(SECTIONS[s])} · coming</p>`;continue}
    h+=`<details><summary>Section ${s} · ${esc(SECTIONS[s])}</summary><ul>`+
      list.map(e=>`<li><a href="#" data-open-law="oap" data-at="${idOf(e.num)}"${e.num.split(".").length>2?' class="lw-oap-sub"':""}>${e.num.includes(".")?esc(e.num)+" "+esc(e.title):"Section "+esc(e.num)+": what it is for"}</a></li>`).join("")+"</ul></details>"}
  nav.innerHTML=h;return nav}

function jump(id,root){
  const t=(root&&root.querySelector("#"+CSS_ESC(id)))||document.getElementById(id);if(!t)return;
  const d=t.closest("details.lwdet");if(d&&!d.open)d.open=true;const pt=t.closest("details.lw-oap-part");if(pt&&!pt.open)pt.open=true;
  t.scrollIntoView({block:"start",behavior:"auto"});
  const f=t.matches("nav")?t:t.querySelector("h3");if(f)f.focus({preventScroll:true})}
const CSS_ESC=s=>window.CSS&&CSS.escape?CSS.escape(s):s;

/* ---------- reading progress: "Continue: x.y.z" and a tick on cards read (localStorage ribo-oap-last, ribo-oap-read) ---------- */
const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function marks(root){const read=new Set(LS.get("ribo-oap-read",[]));
  root.querySelectorAll("article.lwsec[data-sec]").forEach(a=>a.classList.toggle("read",read.has(a.dataset.sec)));
  root.querySelectorAll("details.lw-oap-part").forEach(pt=>{const cs=[...pt.querySelectorAll("article.lwsec")],n=cs.filter(a=>a.classList.contains("read")).length,c=pt.querySelector(".lw-oap-pc");
    c.textContent=`${cs.length} part${cs.length===1?"":"s"}`+(n?` · ${n===cs.length?"all":n} read`:"");c.classList.toggle("done",n>0&&n===cs.length)})}
function watch(root){if(!("IntersectionObserver" in window))return;const timers=new Map();
  const io=new IntersectionObserver(es=>es.forEach(x=>{const a=x.target,n=a.dataset.sec;
    if(x.isIntersecting){LS.set("ribo-oap-last",n);cont();
      if(!a.classList.contains("read")&&!timers.has(a))timers.set(a,setTimeout(()=>{timers.delete(a);const r=new Set(LS.get("ribo-oap-read",[]));r.add(n);LS.set("ribo-oap-read",[...r]);marks(root)},2500))}
    else{clearTimeout(timers.get(a));timers.delete(a)}}),{rootMargin:"-25% 0px -55% 0px"});
  root.querySelectorAll("article.lwsec[data-sec]").forEach(a=>{if(a.dataset.sec!=="intro")io.observe(a)})}
/* "Continue: 3.3.4 …" at the top of the Laws tab, once a card has been read */
function cont(){const L=document.getElementById("lawsList");if(!L)return;let c=document.querySelector(".lw-continue");
  const n=LS.get("ribo-oap-last",null),e=n&&OAPR.sections.find(x=>x.num===n);
  if(!e){if(c)c.hidden=true;return}
  if(!c){c=document.createElement("p");c.className="lw-continue";c.dataset.noabbr="";L.before(c)}
  c.hidden=false;c.innerHTML=`<a href="#" data-open-law="oap" data-at="${idOf(e.num)}">Continue in OAP 1: ${esc(e.num)} ${esc(e.title)} ›</a>`}

function draw(root){
  root.textContent="";
  const intro=document.createElement("div");
  intro.innerHTML=`<p class="lwplain">The standard Owner's Policy, in the policy's own order and numbering. Each card gives the part in plain words first; tap <b>Show the policy wording</b> for the exact words. Your own limits and coverages are on your Certificate.</p>
   <div class="lw-oap-row">${linkBtns(["oap-map"])}</div>`;
  root.appendChild(intro);
  // the policy's own front pages: what the law requires
  const pre=document.createElement("article");pre.className="lwsec";pre.id="lw-oap-0";pre.dataset.sec="intro";
  pre.innerHTML=`<h3 tabindex="-1">What Insurance is Required by Law</h3><p class="lwplain">If you own a car that is driven on an Ontario highway, some coverages are required by law. You may buy more. The policy's own chart is only a general summary: if it differs from a Section, the Section prevails. And if the Statutory Conditions in Section 8 differ from wording in the policy, Section 8 prevails.</p>
   <div class="lwrem"><span class="lwchip"><b>4</b> required: Liability, Accident Benefits, Uninsured Automobile, DCPD <i>policy front pages</i></span><span class="lwchip"><b>Section 8</b> prevails over the policy wording <i>About This Policy</i></span></div>`;
  const f=document.createElement("figure");f.className="lwfig";f.appendChild(FIG.required());const c=document.createElement("figcaption");c.textContent="Required by law and optional coverages (the policy's front pages).";f.appendChild(c);pre.appendChild(f);
  root.appendChild(pre);
  root.appendChild(toc());
  const flat=OAPR.sections.filter(e=>e.num.includes(".")),parts={};
  /* one folded part per Section, so the reader is a short list; one Section opens at a time */
  OAPR.sections.forEach(e=>{const sn=secOf(e.num);let pt=parts[sn];
    if(!pt){pt=document.createElement("details");pt.className="lw-oap-part";pt.dataset.s=sn;
      pt.innerHTML=`<summary><span class="lw-oap-ps">Section ${esc(sn)}</span> <span>${esc(SECTIONS[sn]||"")}</span> <span class="lw-oap-pc"></span></summary>`;
      pt.addEventListener("toggle",()=>{if(pt.open)root.querySelectorAll("details.lw-oap-part[open]").forEach(o=>{if(o!==pt)o.open=false})});
      root.appendChild(pt);parts[sn]=pt}
    pt.appendChild(e.num.includes(".")?card(e,flat.indexOf(e),flat):band(e))});
  marks(root);watch(root);
  if(window.LAWUI&&typeof LAWUI.glossary==="function"){try{LAWUI.glossary(root)}catch(err){console.error(err)}}
}

function render(host){
  css();
  const root=document.createElement("div");root.className="lw-oap-root";host.appendChild(root);roots.push(root);
  root.addEventListener("click",ev=>{
    const tg=ev.target.closest(".lw-oap-tg");
    if(tg){const a=tg.closest(".lwsec"),q=a.querySelector(".lwquote"),pw=a.querySelector(".lw-oap-pw"),show=q.hidden;
      q.hidden=!show;pw.hidden=show;tg.textContent=show?"Read in plain words":"Show the policy wording";
      tg.setAttribute("aria-label",(show?"Read in plain words for ":"Show the policy wording for ")+a.dataset.sec);return}
    const go=ev.target.closest("[data-oap-go]");if(go){jump(go.dataset.oapGo,root);return}
    const t=ev.target.closest("a[data-open-law='oap'][data-at]");
    if(t){ev.preventDefault();ev.stopPropagation();jump(t.dataset.at,root);return}
    const term=ev.target.closest(".lwterm");
    if(term&&!window.LAWUI){const nx=term.nextElementSibling;if(nx&&nx.classList.contains("lw-oap-tip")){nx.remove();term.setAttribute("aria-expanded","false")}
      else{const s=document.createElement("span");s.className="lw-oap-tip";s.setAttribute("role","note");s.textContent=term.dataset.tip;term.after(s);term.setAttribute("aria-expanded","true")}}
  });
  draw(root);
}

/* ---------- register the law ---------- */
const plainText=h=>String(h||"").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
const firstSentence=h=>{const t=plainText(h),m=t.match(/^.{20,160}?[.:](\s|$)/);return m?m[0].trim():t.slice(0,150)};
if(window.LAWS)setTimeout(()=>{css()},0);
if(window.LAWS)LAWS.add({id:"oap",n:"1",title:"OAP 1, the Ontario Automobile Policy",sub:"Owner's Policy, read section by section",
 about:"The standard Ontario car policy in its own order: plain words, the exact wording a tap away, pictures, remember hooks and exam favourites.",
 source:{t:"OAP 1, Ontario Automobile Policy, in RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF)",u:SRC},
 search:OAPR.sections.map(e=>({t:e.num.includes(".")?"OAP "+e.num+" "+e.title:"OAP Section "+e.num+": "+e.title,a:firstSentence(e.plain),at:"#"+idOf(e.num)})),
 render});
})();
