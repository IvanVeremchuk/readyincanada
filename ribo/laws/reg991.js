/* Law 4: Regulation 991 under the Registered Insurance Brokers Act (R.R.O. 1990, Reg. 991), as printed in
   RIBO's Consolidated Examinee Resource. Every rule shown carries its section. Registers itself with LAWS.add. */
(function(){
if(!window.LAWS)return;
const ID="reg991",P="lw-reg991-";
const U="https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf";
const src=t=>({t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), Reg. 991, "+t,u:U});
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

/* ---------- 1. the map: one part per group of sections. col 0 = left, 1 = right; r is worked out by layout() ---------- */
const MAP=[
 {id:"ind",col:0,t:"Individual brokers",s:"s. 5",tone:"a",one:"Who can hold a certificate of registration as a person",
  keys:["Age of majority","Good character","Education + experience","Continuing education"],
  lines:[["Has reached the age of majority.","5 (1) (a) (i)"],
   ["Is of good character, with reason to believe they will do business lawfully, with integrity and honesty.","5 (1) (a) (ii)"],
   ["No conviction for an offence that makes them unfit to act as a broker.","5 (1) (a) (iii)"],
   ["No licence refused, suspended or revoked under the Insurance Act for a reason that makes them unfit.","5 (1) (a) (iv)"],
   ["Meets the education and experience rules of the Qualification and Registration Committee.","5 (1) (a) (v)"],
   ["Complies with this Regulation.","5 (1) (a) (vi)"],
   ["Only business: insurance broker, or broker and life insurance agent, plus any other business the Committee allows on its terms.","5 (1) (b)"],
   ["Works as a sole proprietor, a partner, or an employee of a member that is a sole proprietorship, partnership or corporation.","5 (1)"],
   ["Meets the Council's continuing education requirements.","5 (1) (d)"],
   ["Old exception: other business carried on lawfully just before October 1, 1981, by someone registered under s. 36 of the Act.","5 (2)"],
   ["An offence or a licence problem need not disqualify, if the Committee is satisfied after looking at the circumstances and the time that has passed.","5 (3)"]]},
 {id:"firm",col:1,t:"Brokerages",s:"ss. 6, 7, 7.1",tone:"a",one:"Corporations, partnerships and sole proprietorships",
  keys:["Broker business only","Under a principal broker","Partnership: brokers hold majority"],
  lines:[["A corporation, a partnership or a sole proprietorship can hold a certificate of registration as an insurance broker.","6 (1), 7 (1), 7.1 (1)"],
   ["Its only business: insurance broker, or broker and life insurance agent, plus any other business the Committee allows on its terms.","6 (1) (a), 7 (1) (a), 7.1 (1) (a)"],
   ["It acts as a broker under the direction and supervision of a principal broker.","6 (1) (b), 7 (1) (b), 7.1 (1) (b)"],
   ["Partnership: the majority equity interest and the majority voting interest are held by registered insurance brokers, as clause 7 (1) (c) sets out.","7 (1) (c)"],
   ["It complies with this Regulation.","6 (1) (d), 7 (1) (d), 7.1 (1) (c)"],
   ["Old exception: registered under s. 36 of the Act, and carried on the other business lawfully just before October 1, 1981.","6 (2), 7 (2), 7.1 (2)"],
   ["Partnership ownership exception: registered under s. 36, if the non-broker share has not risen above its October 1, 1981 level.","7 (3)"]]},
 {id:"pb",col:0,t:"Principal broker",s:"s. 7.2",tone:"b",one:"Every brokerage names one broker to direct and supervise it",
  keys:["Notice in writing","Acknowledged in writing","Deputies"],
  lines:[["Every sole proprietorship, partnership or corporation that holds or wants a certificate names an individual broker as its principal broker.","7.2 (1)"],
   ["Qualifies if: no fees owing; no complaint referred to the Discipline Committee or discipline proceedings at the time of the notice; no outstanding Discipline order.","7.2 (2) (a)-(c)"],
   ["Not in a class of membership limited to acting under supervision.","7.2 (2) (d)"],
   ["Is the sole proprietor or its employee, a partner, or an officer or director of the corporation.","7.2 (2) (e)"],
   ["Directs and supervises the business, and can act in its name on applications and reports.","7.2 (2) (f)"],
   ["Designated only after telling the Corporation (RIBO) in writing that the criteria are met, and RIBO acknowledges it in writing.","7.2 (3)"],
   ["Keeps the status only by meeting the Council's education requirements in the Council's time limits.","7.2 (4)"],
   ["May appoint deputies, with duties delegated in writing. Section 7.2 (except the power to appoint) applies to deputies too.","7.2 (5), (6)"]]},
 {id:"bar",col:1,t:"Pressure bars registration",s:"s. 8",tone:"other",one:"No certificate if the applicant, or someone in the same office space, can pressure buyers",
  keys:["Inducement","Coercion","Undue influence"],
  lines:[["No certificate if the Committee is satisfied the applicant is in a position to offer inducements, or use coercion or undue influence, to control, direct or secure insurance business.","8 (a)"],
   ["The same if a person using office space in the same business premises is in that position.","8 (b)"]]},
 {id:"place",col:0,t:"Placing insurance",s:"s. 9",tone:"b",one:"The client gets proof of the insurance",
  keys:["21 days","Copy to each insurer"],
  lines:[["When you negotiate or place insurance for a client, give the client a policy or a certificate of coverage within 21 days after placing it.","9 (1)"],
   ["At the same time, send a copy to each insurer named on it.","9 (1)"],
   ["The certificate shows: the insured's name and mailing address; the coverage; each insurer's full name; the amount placed with each.","9 (2)"]]},
 {id:"unlic",col:1,t:"Unlicensed insurers",s:"s. 10",tone:"other",one:"Only through three gates, then a sworn return every quarter",
  keys:["4 risks","Written consent","Quarterly: 30 days"],
  lines:[["Only if: you told the client the 4 risks; the client consented in writing; and enough insurance can't be had from licensed insurers at reasonable rates or on the form needed.","10 (1)"],
   ["The 4 risks: not regulated under the Insurance Act; orderly payment of claims may be harder; the Chief Executive Officer has no authority over it; provincial and federal taxes are payable.","10 (1) (a)"],
   ["Auto insurance: only the part above the minimum liability coverage the Insurance Act requires.","10 (2)"],
   ["Within 30 days after the end of March, June, September and December: file a return under oath or affirmation with the Chief Executive Officer.","10 (3) (a)"],
   ["At the same time, pay the Minister of Finance the premium taxes a licensed insurer would pay on those premiums.","10 (3) (b)"]]},
 {id:"fees",col:0,t:"Fees",s:"s. 12",tone:"b",one:"A fee on top of the commission is told first",
  keys:["Tell before","Fee + premium kept + total"],
  lines:[["Charging a fee as well as keeping part of the premium? Before placing the insurance or giving the service, tell the person the fee, the part of the premium you keep, and your total pay on the deal.","12 (1)"],
   ["Interest on overdue accounts or instalment plans is not a fee for this rule.","12 (2)"],
   ["Code of conduct rule 8: no fee that wasn't fully disclosed (or its basis) before the service, and none so out of proportion that it is unconscionable.","14, rule 8"]]},
 {id:"code",col:1,t:"Code of conduct",s:"s. 14",tone:"a",one:"16 duties: rules 1 to 15, plus 7.1",
  keys:["Integrity","Competence","Confidentiality","Conflicts in writing","Cooperate"],
  lines:[["Act with integrity toward clients, the public, other members and insurers.","14, rule 1"],
   ["Be competent to do the services you take on for a client.","14, rule 2"],
   ["Serve clients conscientiously, diligently and efficiently, at least as well as members would generally expect.","14, rule 3"],
   ["Be candid and honest when advising clients.","14, rule 4"],
   ["Keep client information strictly confidential. Share it only if the client allows, the law requires, or it is needed to negotiate with insurers for the client.","14, rule 5"],
   ["Follow the rules for keeping client property safe; if there are none, or you are in doubt, take the care a careful person takes of their own property.","14, rule 6"],
   ["Another business or job must not put your integrity, independence or competence at risk.","14, rule 7"],
   ["Disclose in writing to a client or prospective client any conflict of interest, or potential one, tied to a transaction or recommendation.","14, rule 7.1"],
   ["No fee that isn't fully disclosed (or its basis) before the service, or that is unconscionable.","14, rule 8"],
   ["Encourage public respect for the profession and try to improve it.","14, rule 9"],
   ["Offer your services efficiently and conveniently, in a way that earns respect and confidence.","14, rule 10"],
   ["Help keep the profession's integrity, and take part in its activities.","14, rule 11"],
   ["Help prevent unauthorized practice.","14, rule 12"],
   ["Be courteous and act in good faith toward members, the public, insurers and RIBO.","14, rule 13"],
   ["Cooperate in a RIBO investigation.","14, rule 14"],
   ["Tell RIBO if a regulator outside Ontario makes a finding of incompetence or misconduct (or similar) against you.","14, rule 15"]]},
 {id:"mis",col:0,t:"Misconduct",s:"ss. 15, 15.1",tone:"other",one:"16 kinds, listed in s. 15 (1)",
  keys:["Gifts to insure","Rebates","Referral fees","Wrong name","Claims delay"],
  lines:[["Solicitation or advertising that doesn't fit the honour and dignity of the profession, including misleading or incomplete illustrations, circulars or statements about a policy.","15 (1) 1"],
   ["An incomplete comparison with another insurer's policy, to get someone to lapse, forfeit or surrender a policy.","15 (1) 2"],
   ["Any payment, allowance, gift or thing of value offered as an inducement to insure.","15 (1) 3"],
   ["A premium deal other than the one in the policy, or a rebate of premium. A dividend, bonus, profit or savings the policy provides for is allowed.","15 (1) 4"],
   ["Coercion or undue influence to get a preference or to control, direct or secure insurance business.","15 (1) 5"],
   ["Advertising or doing business under any name other than the registered one.","15 (1) 6"],
   ["Practices that cause unreasonable delay or resistance to the fair adjustment of claims.","15 (1) 7"],
   ["Not doing business in line with the code of conduct.","15 (1) 8"],
   ["Not complying with the Act, this Regulation or RIBO's by-laws.","15 (1) 9"],
   ["Acting as an insurance agent, or making people reasonably believe you are one.","15 (1) 10"],
   ["Being convicted, after October 1, 1981, of a criminal offence or an Insurance Act offence.","15 (1) 11"],
   ["Paying or accepting a referral or finder's fee with someone outside the allowed list.","15 (1) 12"],
   ["A director, officer, partner or principal broker knowingly agreeing to the brokerage's misconduct.","15 (1) 13"],
   ["Giving false or misleading information to RIBO.","15 (1) 14"],
   ["Acting as principal broker without meeting the Council's education requirements.","15 (1) 15"],
   ["A principal broker who believes, on reasonable and probable grounds, that a member they direct committed misconduct, and doesn't report it.","15 (1) 16"],
   ["Referral fees are allowed with: licensed insurance agents or brokers, mutual fund sellers, real estate agents or brokers, or mortgage brokers (any jurisdiction); financial planners; premium financing businesses; businesses whose products or services reduce insurance risk.","15 (1) 12"],
   ["Being licensed as, and acting as, a life insurance agent is not misconduct.","15 (2)"],
   ["A finding of incompetence or misconduct by a broker or agent regulator outside Ontario counts here too, if the Discipline Committee finds the facts would amount to it in Ontario.","15.1"]]},
 {id:"disc",col:1,t:"Fines and publishing",s:"ss. 22, 23",tone:"other",one:"The most a misconduct fine can be",
  keys:["$100,000","Individual: $25,000","Decisions public"],
  lines:[["Maximum fine for misconduct: $100,000.","22"],
   ["If the member is an individual, the maximum is $25,000.","22"],
   ["Findings and decisions of the Qualification and Registration Committee and the Discipline Committee may be given to anyone who asks, and published, unless the Committee orders otherwise.","23"]]},
 {id:"trust",col:0,t:"Trust accounts",s:"s. 16",tone:"b",one:"Premium money is held in trust, not mixed with your own",
  keys:["3 banking days","90 days"],
  lines:[["Every sole proprietor, partnership or corporation keeps a trust account (or accounts) for all trust funds received.","16 (1)"],
   ["A member who is not a sole proprietor, partnership or corporation can't control trust funds or keep a trust account in their own name.","16 (8)"]]},
 {id:"tw",in:"trust",t:"Where",s:"16 (1)-(3)",tone:"b",one:"Ontario branch, in the member's name",keys:["4+ / 2+ provinces"],
  lines:[["At an Ontario branch of a bank in Schedule I or II of the Bank Act, a trust corporation, a loan corporation or a credit union.","16 (1)"],
   ["Kept in the member's name and designated as a trust account.","16 (1)"],
   ["Licensed in 4 or more provinces with an office in each: on application, Council must allow the account in any of them; for good and due cause it may set terms or revoke.","16 (2)"],
   ["Licensed in 2 or more provinces: on application, Council may allow it, may set terms, and may revoke at any time.","16 (3)"]]},
 {id:"td",in:"trust",t:"Deposit, pay out",s:"16 (4)",tone:"b",one:"As soon as practicable",keys:["3 banking days"],
  lines:[["Deposit trust money (or invest it in an allowed investment) as soon as practicable after receiving it.","16 (4) 1"],
   ["Never knowingly later than 3 banking days after the day it is received.","16 (4) 2"],
   ["Money in the trust account may later be invested in an allowed investment.","16 (4) 3"],
   ["Pay out or withdraw only on the terms the money was received under.","16 (4) 4"],
   ["Money that belongs to you may go from the trust account to your general account.","16 (4) 5"]]},
 {id:"ti",in:"trust",t:"Invest",s:"16 (5)",tone:"b",one:"Only the kinds listed",keys:["GICs: 5 years","T-bills: 30 days"],
  lines:[["Deposits, GICs and similar debt from a Schedule I or II bank, trust or loan corporation, credit union, or the Government of Canada or a province: term not over 5 years, repayable on demand.","16 (5) 1"],
   ["Treasury bills and similar, issued or guaranteed by Canada or a province, for 30 days or less.","16 (5) 2"],
   ["Mutual or pooled funds that invest only in short-term money market instruments.","16 (5) 3"],
   ["Bankers' acceptances.","16 (5) 4"],
   ["Short-term debt of non-financial corporations, for 1 year or less, rated highest or superior credit quality by the Dominion Bond Rating Service.","16 (5) 5"]]},
 {id:"to",in:"trust",t:"Always able to pay",s:"16 (6)-(9)",tone:"b",one:"Trust obligations met at all times",keys:["90 days","Account: 30 days"],
  lines:[["Always able to meet all trust obligations from the trust account, trust investments and trust funds receivable.","16 (6)"],
   ["Premiums receivable for more than 90 days don't count.","16 (6) (c)"],
   ["Account for all trust funds within 30 days after a written request from the Manager, Council or a committee.","16 (7)"],
   ["Every trust cheque has the words \"trust account\" and the member's name printed on it.","16 (9)"]]},
 {id:"rec",col:1,t:"Books and records",s:"s. 17",tone:"a",one:"What a brokerage with a trust account writes down, and for how long",
  keys:["Monthly trust totals","Audit: 30 days","6 years","Inspect any time"],
  lines:[["Record all money received in trust, all trust payments, all other business money in and out, and all property held in trust (such as securities, bonds or treasury bills).","17 (1)"],
   ["Minimum: a receipts and payments book that separates trust money from your own; a record of commissions, fees and billings; bank statements, cashed cheques and deposit slips for trust and general accounts.","17 (2) (a)-(c)"],
   ["A record of the monthly totals of trust assets and trust liabilities, and a list of property held in trust.","17 (2) (d), (e)"],
   ["The Manager, Council or a committee (or their representative) may inspect them at any time.","17 (3)"],
   ["Give the Manager a current audited financial statement within 30 days after a written request.","17 (4)"],
   ["Keep accounting records by generally accepted accounting principles.","17 (5)"],
   ["Records may be in a bound or looseleaf book or on an electronic or other device. If not bound: guard against falsifying, and be able to produce them accurately in a reasonable time.","17 (6), (7)"],
   ["They are proof of the facts in them, unless there is evidence to the contrary.","17 (8)"],
   ["Keep each record for at least the 6-year period before your most recent fiscal year-end.","17 (9)"]]},
 {id:"alt",col:1,t:"Other terms instead",s:"s. 18",tone:"other",one:"Council can set equal protection in place of ss. 16, 17 and 21",
  keys:["Equal protection","Surety bond"],
  lines:[["On application, Council may set other terms instead of sections 16, 17 and 21.","18 (1)"],
   ["Only if they give an equal level of protection.","18 (2)"],
   ["One possible term: a surety bond payable to RIBO (the Corporation).","18 (3)"]]},
 {id:"eq",col:1,t:"Equity capital",s:"s. 19",tone:"a",one:"A minimum cushion of the brokerage's own money, at all times",
  keys:["Sole proprietor: $2,500","Corp. or partnership: $5,000"],
  lines:[["Sole proprietors, partnerships and corporations keep equity capitalization at all times of at least the greater of: the highest deductible on their E&O and fidelity policies, or $2,500 (sole proprietor) / $5,000 (corporation or partnership).","19"]]},
 {id:"eo",col:0,t:"E&O and fidelity",s:"s. 20",tone:"a",one:"Insurance every brokerage must carry",
  keys:["E&O: $3,000,000","Fidelity: $100,000","Notice: 30 days"],
  lines:[["E&O insurance with extended cover for losses from fraudulent acts, or another financial guarantee the Manager approves: at least $3,000,000 for any one occurrence.","20 (1)"],
   ["Fidelity insurance against dishonesty of employees, a proprietor, partners, directors, officers and shareholders: at least $100,000 for any one occurrence.","20 (2)"],
   ["Each policy has an endorsement: the Manager gets written notice of cancellation or non-renewal, and it takes effect only 30 days after the Manager actually receives it.","20 (3)"],
   ["The certificate of registration expires on the date the cancellation or non-renewal takes effect, unless the insurance is replaced or the Manager is satisfied first.","20 (4)"]]},
 {id:"pos",col:1,t:"Position reports",s:"s. 21",tone:"b",one:"Two reports a year to the Manager",
  keys:["90 days","9 months"],
  lines:[["Within 90 days after fiscal year-end: a position report showing financial and trust positions as of the year-end, with details of financial guarantees and the markets used.","21 (1)"],
   ["Within 9 months of your latest year-end: a second position report, showing your position on the day 6 months after that year-end.","21 (2)"],
   ["Both on the form the Council approves.","21 (1), (2)"]]},
 {id:"mail",col:0,t:"Mailing address",s:"s. 24",tone:"other",one:"Where the business is, not a box",
  keys:["Business address","No P.O. box"],
  lines:[["A broker, or a partner or employee of a broker business, keeps a mailing address (for s. 28 of the Act) where the business is carried on, not a post office box number.","24 (1)"],
   ["That doesn't apply to an individual whose certificate is suspended. A suspended individual can't keep a mailing address that is a home address and a P.O. box number.","24 (2), (3)"]]}
];
// the same sizes oapmap draws with, so every box is tall enough for its words and chips
function wrapN(s,n){const out=[];let l="";s.split(" ").forEach(w=>{if(l&&(l+" "+w).length>n){out.push(l);l=w}else l=l?l+" "+w:w});if(l)out.push(l);return out}
function subH(s){let yy=38+(wrapN(s.t,Math.floor(177/13.2)).length-1)*24.2+10+wrapN(s.one,Math.floor(177/8.5)).length*21.25,b=yy;
  if(s.keys.length){let cx=14,cy=yy+16;s.keys.forEach(k=>{const cw=k.length*15*.52+18;if(cx+cw>205-14){cx=14;cy+=38}cx+=cw+10});b=cy+28}return Math.ceil(b+16)}
function layout(parts){
  const colY=[100,100],X=[20,510],W=470;
  parts.filter(p=>!p.in).forEach(p=>{const x=X[p.col],y=colY[p.col];
    let yy=y+52+(wrapN(p.t,Math.floor(422/20.4)).length-1)*37.4+14+wrapN(p.one,Math.floor(422/12)).length*30,bottom=yy;
    if(p.keys.length){let cx=x+24,cy=yy+20;p.keys.forEach(k=>{const cw=k.length*21*.52+26;if(cx+cw>x+W-24){cx=x+24;cy+=50}cx+=cw+10});bottom=cy+40}
    const subs=parts.filter(s=>s.in===p.id);
    if(subs.length){let sy=bottom+20;for(let i=0;i<subs.length;i+=2){const row=subs.slice(i,i+2),rh=Math.max(...row.map(subH));row.forEach((s,j)=>{s.r=[x+24+j*217,sy,205,rh]});sy+=rh+12}bottom=sy-12}
    const h=Math.ceil(bottom-y+46);p.r=[x,y,W,h];colY[p.col]=y+h+20});
  return Math.max(...parts.map(p=>p.r[1]+p.r[3]))+20}
const MAPH=layout(MAP);

/* ---------- 2. remember: every number with its section. k: t = time, m = money, n = count ---------- */
const REM=[
 ["21","days","Policy or certificate of coverage to the client, after placing","s. 9 (1)","t"],
 ["4","risks","To tell the client before using an unlicensed insurer","s. 10 (1) (a)","n"],
 ["30","days","After each quarter: return for unlicensed insurers","s. 10 (3)","t"],
 ["3","banking days","Latest to deposit trust money","s. 16 (4)","t"],
 ["4+ / 2+","provinces","Trust account outside Ontario: Council must / may allow","s. 16 (2), (3)","n"],
 ["5","years","Longest term for trust deposits and GICs","s. 16 (5)","t"],
 ["30","days or less","Treasury bills for trust money","s. 16 (5)","t"],
 ["1","year or less","Short-term corporate debt for trust money","s. 16 (5)","t"],
 ["90","days","Premiums owed longer don't count toward trust obligations","s. 16 (6)","t"],
 ["30","days","Account for trust funds, after a written request","s. 16 (7)","t"],
 ["30","days","Audited financial statement, after a written request","s. 17 (4)","t"],
 ["6","years","Keep records: the 6 years before the latest fiscal year-end","s. 17 (9)","t"],
 ["$2,500","or more","Equity capital, sole proprietor","s. 19","m"],
 ["$5,000","or more","Equity capital, corporation or partnership","s. 19","m"],
 ["$3,000,000","or more","E&O for any one occurrence","s. 20 (1)","m"],
 ["$100,000","or more","Fidelity for any one occurrence","s. 20 (2)","m"],
 ["30","days","E&O or fidelity cancellation takes effect after the Manager gets notice","s. 20 (3)","t"],
 ["90","days","Position report, after fiscal year-end","s. 21 (1)","t"],
 ["9","months","Second position report, as of 6 months after year-end","s. 21 (2)","t"],
 ["$100,000","at most","Fine for misconduct","s. 22","m"],
 ["$25,000","at most","Fine for misconduct, individual member","s. 22","m"],
 ["16","kinds","Of misconduct listed","s. 15 (1)","n"],
 ["Oct 1, 1981","","Cut-off date for the old exceptions","ss. 5, 6, 7, 7.1","n"]
];

/* ---------- 3. step by step ---------- */
const T=()=>({kind:"text",size:"s"});
const XP=[
{key:"trust",title:"How premium money moves through the trust account",
 height:230,
 parts:{h:{kind:"text",size:"l"},m:{kind:"text",size:"m"},t1:T(),t2:T(),t3:T(),t4:T(),
  cli:{kind:"person",tone:"b"},cash:{kind:"box",w:44,h:34,tone:"b"},tr:{kind:"box",w:150,h:44,tone:"a"},inv:{kind:"box",w:130,h:40,tone:"other"},
  ins:{kind:"box",w:110,h:40,tone:"b"},gen:{kind:"box",w:110,h:40,tone:"plain"},chq:{kind:"box",w:220,h:50,tone:"plain"},
  r1:{kind:"box",w:108,h:40,tone:"a"},r2:{kind:"box",w:108,h:40,tone:"other"},r3:{kind:"box",w:108,h:40,tone:"b"}},
 steps:[
  {say:"A client pays you a premium for an insurer, by cash, cheque or any other way. You hold that money in trust: it is not yours.",
   on:{h:[180,32,"Trust money"],cli:[110,118],cash:[200,112,"$"],t1:[180,180,"money received in trust for an insurer"],t2:[180,204,"s. 16 (4), s. 17 (1) (a)"]}},
  {say:"Deposit it into a trust account as soon as practicable. Never knowingly later than 3 banking days after the day you receive it.",
   on:{h:[180,32,"3 banking days"],cli:[40,118],cash:[105,112,"$"],tr:[262,112,"Trust account"],t1:[180,180,"as soon as practicable, and never"],t2:[180,204,"knowingly after 3 banking days"]}},
  {say:"The trust account is at an Ontario branch of a bank listed in Schedule I or II of the Bank Act, a trust corporation, a loan corporation or a credit union. It is in the member's name and designated as a trust account.",
   on:{h:[180,32,"Which account?"],tr:[180,88,"Trust account"],t1:[180,138,"Ontario branch: Schedule I or II bank,"],t2:[180,162,"trust or loan corporation, credit union"],t3:[180,186,"in the member's name, marked as trust"],t4:[180,212,"s. 16 (1)"]}},
  {say:"You may invest trust money, but only in the kinds section 16 (5) lists. For example: deposits and GICs with a term of up to 5 years that can be repaid on demand, or treasury bills of 30 days or less.",
   on:{h:[180,32,"Allowed investments"],tr:[95,100,"Trust account"],inv:[275,100,"Investments"],t1:[180,150,"only the kinds listed in s. 16 (5),"],t2:[180,174,"e.g. GICs: up to 5 years, on demand"],t3:[180,198,"or T-bills: 30 days or less"]}},
  {say:"Money leaves the trust account only on the terms you received it under. In this picture it goes to the insurer; that part is only an illustration.",
   on:{h:[180,32,"Paying it out"],tr:[95,100,"Trust account"],ins:[275,100,"Insurer"],t1:[180,150,"only on the terms it was received under"],t2:[180,174,"(the insurer is an illustration)"],t3:[180,198,"s. 16 (4), paragraph 4"]}},
  {say:"Money in the trust account that belongs to you may be moved to your general account.",
   on:{h:[180,32,"Your own money"],tr:[95,100,"Trust account"],gen:[275,100,"General"],t1:[180,150,"money that belongs to you may move"],t2:[180,174,"to your general account"],t3:[180,198,"s. 16 (4), paragraph 5"]}},
  {say:"Every cheque drawn on a trust account has the words trust account and the member's name printed on it.",
   on:{h:[180,32,"Trust cheques"],chq:[180,100,"TRUST ACCOUNT"],t1:[180,150,"+ the member's name, printed"],t2:[180,174,"on every trust account cheque"],t3:[180,198,"s. 16 (9)"]}},
  {say:"At all times you must be able to pay every trust obligation from three places: the trust account, trust investments, and trust funds owed to you. Premiums owed for more than 90 days don't count.",
   on:{h:[180,32,"Always able to pay"],r1:[62,96,"Account"],r2:[180,96,"Invested"],r3:[298,96,"Owed"],t1:[180,146,"trust account + trust investments"],t2:[180,170,"+ trust funds owed to you"],t3:[180,194,"but not premiums owed over 90 days"],t4:[180,218,"s. 16 (6)"]}},
  {say:"Write it all down: every trust receipt and payment, and the monthly totals of trust assets and trust liabilities. Keep records for the 6-year period before your most recent fiscal year-end.",
   on:{h:[180,32,"Write it all down"],m:[180,84,"Monthly trust totals"],t1:[180,126,"every trust receipt and payment"],t2:[180,150,"kept for the 6-year period before"],t3:[180,174,"your most recent fiscal year-end"],t4:[180,204,"s. 17 (1), (2), (9)"]}}],
 note:"The picture's client and insurer only illustrate the rule; the rules are in s. 16 and s. 17.",
 source:src("sections 16 and 17")},
{key:"eo",title:"E&O, fidelity and equity capital: what if a policy ends?",
 height:230,
 parts:{h:{kind:"text",size:"l"},big:{kind:"text",size:"l",tone:"a"},t1:T(),t2:T(),t3:T(),t4:T(),t5:T(),
  b1:{kind:"box",w:130,h:44,tone:"b"},b2:{kind:"box",w:130,h:44,tone:"other"},pol:{kind:"box",w:100,h:40,tone:"a"},nt:{kind:"box",w:90,h:34,tone:"plain"},
  mgr:{kind:"person",tone:"b"},ce:{kind:"box",w:150,h:44,tone:"other"},x:{kind:"burst"}},
 steps:[
  {say:"Every sole proprietor, partnership or corporation carries errors and omissions insurance, with extended cover for losses from fraudulent acts, or another financial guarantee the Manager approves. At least 3 million dollars for any one occurrence.",
   on:{h:[180,32,"E&O insurance"],big:[180,84,"$3,000,000"],t1:[180,124,"at least, for any one occurrence"],t2:[180,152,"covers loss from fraudulent acts too"],t3:[180,176,"or a guarantee the Manager approves"],t4:[180,206,"s. 20 (1)"]}},
  {say:"It also carries fidelity insurance, against losses from the dishonesty of employees, a proprietor, partners, directors, officers and shareholders. At least 100 thousand dollars for any one occurrence.",
   on:{h:[180,32,"Fidelity insurance"],big:[180,84,"$100,000"],t1:[180,124,"at least, for any one occurrence"],t2:[180,152,"losses from dishonesty of employees,"],t3:[180,176,"a proprietor, partners, directors,"],t4:[180,200,"officers and shareholders"],t5:[180,224,"s. 20 (2)"]}},
  {say:"Equity capitalization, at all times: at least the highest deductible on those E&O and fidelity policies, or $2,500 for a sole proprietor and $5,000 for a corporation or partnership, whichever is greater.",
   on:{h:[180,32,"Equity capital"],b1:[92,88,"$2,500"],b2:[268,88,"$5,000"],t1:[92,128,"sole proprietor"],t2:[268,128,"corp. or partnership"],t3:[180,166,"or the highest E&O or fidelity"],t4:[180,190,"deductible, whichever is greater"],t5:[180,216,"s. 19"]}},
  {say:"Each policy carries an endorsement: if it is cancelled or not renewed, the Manager must be given written notice.",
   on:{h:[180,32,"Policy ending?"],pol:[60,100,"Policy"],nt:[180,100,"Notice"],mgr:[300,104],t1:[300,150,"Manager"],t2:[180,180,"written notice to the Manager"],t3:[180,206,"s. 20 (3)"]}},
  {say:"The cancellation or non-renewal takes effect only 30 days after the Manager actually receives that notice.",
   on:{h:[180,32,"30 days"],pol:[60,100,"Policy"],nt:[180,100,"Notice"],mgr:[300,104],t1:[300,150,"Manager"],t2:[180,180,"after the Manager actually receives it"],t3:[180,206,"s. 20 (3)"]}},
  {say:"On the day the cancellation takes effect, the member's certificate of registration expires, unless the insurance was replaced before then or the Manager is satisfied the member still complies.",
   on:{h:[180,32,"Not replaced?"],ce:[180,96,"Certificate"],x:[262,78],t1:[180,146,"expires the day the cancellation"],t2:[180,170,"takes effect, unless replaced first"],t3:[180,194,"or the Manager is satisfied"],t4:[180,218,"s. 20 (4)"]}}],
 note:"These rules apply to members who are sole proprietors, partnerships or corporations.",
 source:src("sections 19 and 20")},
{key:"unlic",title:"Placing insurance with an unlicensed insurer",
 height:230,
 parts:{h:{kind:"text",size:"l"},t1:T(),t2:T(),t3:T(),t4:T(),t5:T(),
  g1:{kind:"box",w:96,h:44,tone:"a"},g2:{kind:"box",w:96,h:44,tone:"b"},g3:{kind:"box",w:96,h:44,tone:"other"},car:{kind:"car",tone:"other"},
  q1:{kind:"box",w:70,h:40,tone:"plain"},q2:{kind:"box",w:70,h:40,tone:"plain"},q3:{kind:"box",w:70,h:40,tone:"plain"},q4:{kind:"box",w:70,h:40,tone:"plain"}},
 steps:[
  {say:"You may act or assist in placing insurance with an insurer not licensed under the Insurance Act only if all three gates are passed.",
   on:{h:[180,32,"Unlicensed insurer"],g1:[66,100,"Gate 1"],g2:[180,100,"Gate 2"],g3:[294,100,"Gate 3"],t1:[180,156,"all three, or you can't place it"],t2:[180,182,"s. 10 (1)"]}},
  {say:"Gate 1: tell the client four risks. The insurer is not regulated under the Insurance Act. Orderly payment of claims may be harder. The Chief Executive Officer has no authority over it. Provincial and federal taxes are payable.",
   on:{h:[180,32,"Gate 1: 4 risks"],g1:[180,72,"Gate 1"],t1:[180,114,"1. not regulated by the Insurance Act"],t2:[180,138,"2. orderly claims payment may be harder"],t3:[180,162,"3. the CEO has no authority over it"],t4:[180,186,"4. provincial and federal taxes payable"],t5:[180,214,"s. 10 (1) (a)"]}},
  {say:"Gate 2: the client gives written consent.",
   on:{h:[180,32,"Gate 2: consent"],g1:[66,100,"Gate 1"],g2:[180,100,"Gate 2"],t1:[180,156,"the client consents in writing"],t2:[180,182,"s. 10 (1) (b)"]}},
  {say:"Gate 3: enough insurance can't be had from licensed insurers at reasonable rates, or on the form of contract the client needs.",
   on:{h:[180,32,"Gate 3: no other way"],g1:[66,100,"Gate 1"],g2:[180,100,"Gate 2"],g3:[294,100,"Gate 3"],t1:[180,150,"licensed insurers can't give enough"],t2:[180,174,"at reasonable rates or on the form"],t3:[180,198,"of contract the client needs"],t4:[180,222,"s. 10 (1) (c)"]}},
  {say:"Auto insurance: only the part above the minimum liability coverage the Insurance Act requires may go to an unlicensed insurer.",
   on:{h:[180,32,"Auto insurance?"],car:[180,104],t1:[180,150,"only the part above the minimum"],t2:[180,174,"liability the Insurance Act requires"],t3:[180,200,"s. 10 (2)"]}},
  {say:"Then, every quarter: within 30 days after the end of March, June, September and December, file a return under oath or affirmation with the Chief Executive Officer, listing all such insurance.",
   on:{h:[180,32,"Every quarter"],q1:[51,96,"Mar"],q2:[137,96,"Jun"],q3:[223,96,"Sep"],q4:[309,96,"Dec"],t1:[180,146,"+ 30 days after each quarter ends:"],t2:[180,170,"a sworn return to the CEO"],t3:[180,196,"s. 10 (3) (a)"]}},
  {say:"At the same time, pay the Minister of Finance the premium taxes that would be payable if a licensed insurer had received those premiums.",
   on:{h:[180,32,"And the taxes"],q1:[51,96,"Mar"],q2:[137,96,"Jun"],q3:[223,96,"Sep"],q4:[309,96,"Dec"],t1:[180,146,"same time: premium taxes to the"],t2:[180,170,"Minister of Finance, as if a licensed"],t3:[180,194,"insurer had received the premiums"],t4:[180,218,"s. 10 (3) (b)"]}}],
 note:"CEO here means the Chief Executive Officer named in s. 10.",
 source:src("section 10")},
{key:"pb",title:"The principal broker: who it is and what it must do",
 height:230,
 parts:{h:{kind:"text",size:"l"},t1:T(),t2:T(),t3:T(),t4:T(),t5:T(),t6:T(),t7:T(),t8:T(),
  firm:{kind:"box",w:200,h:44,tone:"a"},pb:{kind:"person",tone:"b"},d1:{kind:"person",tone:"other"},d2:{kind:"person",tone:"other"},
  rb:{kind:"box",w:90,h:40,tone:"plain"},nt:{kind:"box",w:90,h:34,tone:"b"},x:{kind:"burst"}},
 steps:[
  {say:"Every sole proprietorship, partnership or corporation that holds, or wants, a certificate of registration names one individual broker as its principal broker.",
   on:{h:[180,32,"One principal broker"],firm:[180,84,"The brokerage"],pb:[180,150],t1:[180,196,"an individual broker who directs it"],t2:[180,220,"s. 7.2 (1)"]}},
  {say:"Who qualifies? No fees owing. No complaint referred to the Discipline Committee, or discipline proceedings, at the time of the notice. No outstanding Discipline order. Not in a class limited to supervised work. The sole proprietor or its employee, a partner, or an officer or director. And directs, supervises and can act for the business.",
   on:{h:[180,30,"Who qualifies?"],t1:[180,64,"no fees owing"],t2:[180,86,"no pending complaint or discipline"],t3:[180,108,"no outstanding Discipline order"],t4:[180,130,"not limited to supervised work"],t5:[180,152,"sole proprietor or its employee,"],t6:[180,174,"a partner, or an officer or director"],t7:[180,196,"directs, supervises, acts for it"],t8:[180,220,"s. 7.2 (2)"]}},
  {say:"The member tells RIBO in writing that they meet these criteria. Only after RIBO acknowledges the notice in writing can the member be designated.",
   on:{h:[180,32,"Writing both ways"],pb:[60,110],nt:[180,104,"Notice"],rb:[300,104,"RIBO"],t1:[180,160,"notice in writing, and RIBO's"],t2:[180,184,"written acknowledgment, first"],t3:[180,210,"s. 7.2 (3)"]}},
  {say:"To keep the role, the principal broker meets the education requirements the Council sets, within the Council's time limits. Acting as principal broker without them is misconduct.",
   on:{h:[180,32,"Keep it up"],pb:[180,104],t1:[180,152,"meet the Council's education rules"],t2:[180,176,"in the Council's time limits"],t3:[180,202,"s. 7.2 (4); s. 15 (1) 15"]}},
  {say:"The principal broker may appoint one or more deputies and delegates their duties in writing. Section 7.2, except the power to appoint deputies, applies to deputies too.",
   on:{h:[180,32,"Deputies"],pb:[180,100],d1:[90,112],d2:[270,112],t1:[180,160,"duties delegated in writing"],t2:[180,184,"deputies meet the same criteria"],t3:[180,210,"s. 7.2 (5), (6)"]}},
  {say:"If a principal broker believes, on reasonable and probable grounds, that a member under their direction has committed misconduct, whatever that member's registration class, failing to report it is itself misconduct.",
   on:{h:[180,32,"Report it"],pb:[100,110],d1:[260,110],x:[296,86],t1:[180,160,"reasonable and probable grounds?"],t2:[180,184,"not reporting is misconduct"],t3:[180,210,"s. 15 (1) 16"]}}],
 note:"RIBO is the Corporation the regulation refers to.",
 source:src("sections 7.2 and 15 (1)")}
];

/* ---------- 4. is this misconduct? m = true when it is ---------- */
const SORT=[
 ["To win a new client, you offer a gift card if they buy a policy through you.",true,"A payment, gift or thing of value offered as an inducement to insure is misconduct.","s. 15 (1) 3"],
 ["You give a client back part of the premium the policy sets, as a rebate.",true,"A rebate of all or part of the premium stipulated by the policy is misconduct.","s. 15 (1) 4"],
 ["A client receives a dividend that the policy itself provides for.",false,"A dividend, bonus, profit or savings provided for in the policy is expressly allowed.","s. 15 (1) 4"],
 ["You pay a referral fee to a licensed real estate broker who sent you a client.",false,"Licensed real estate agents and brokers are on the allowed list.","s. 15 (1) 12 iii"],
 ["You pay a finder's fee to a neighbour who has no licence and none of the listed businesses.",true,"Referral and finder's fees are allowed only with the people and businesses on the list.","s. 15 (1) 12"],
 ["You accept a referral fee from a licensed mortgage broker.",false,"Licensed mortgage brokers are on the allowed list.","s. 15 (1) 12 iv"],
 ["You pay a referral fee to a business that provides premium financing.",false,"A business that finances insurance premiums is on the allowed list.","s. 15 (1) 12 vi"],
 ["Your sign and business cards use a catchy name that is not the name you are registered under.",true,"Advertising or doing business under any name other than the registered one is misconduct.","s. 15 (1) 6"],
 ["To get a client to drop a policy with another insurer, you show a comparison that leaves out important parts.",true,"An incomplete comparison used to get someone to lapse, forfeit or surrender a policy is misconduct.","s. 15 (1) 2"],
 ["You keep stalling a client's claim so its fair adjustment is unreasonably delayed.",true,"Conduct that causes unreasonable delay or resistance to the fair adjustment of claims is misconduct.","s. 15 (1) 7"],
 ["Your website makes people reasonably believe you are an insurance agent.",true,"Acting as, or holding yourself out as, an insurance agent is misconduct.","s. 15 (1) 10"],
 ["You are a broker and also licensed as a life insurance agent under the Insurance Act.",false,"Nothing in s. 15 stops a member from being licensed and acting as a life insurance agent.","s. 15 (2)"],
 ["As principal broker, you have reasonable and probable grounds to think a broker you direct committed misconduct. You don't report it.",true,"Failing to report it is misconduct by the principal broker.","s. 15 (1) 16"],
 ["You keep acting as principal broker after missing the Council's education requirements for the role.",true,"Acting as principal broker without meeting those requirements is misconduct.","s. 15 (1) 15; s. 7.2 (4)"],
 ["You give RIBO misleading information.",true,"Providing false or misleading information to the Corporation is misconduct.","s. 15 (1) 14"],
 ["You have a potential conflict of interest tied to your recommendation and don't disclose it in writing.",true,"The code requires written disclosure of conflicts; not following the code is misconduct.","s. 14 rule 7.1; s. 15 (1) 8"],
 ["While negotiating with an insurer for your client, you give the underwriter the client information it needs.",false,"The code allows sharing client information when needed to negotiate with insurers for the client.","s. 14 rule 5"],
 ["You charge interest on an overdue account and didn't list it as a fee for service.",false,"Interest on overdue or instalment accounts is not a fee for service under the fee disclosure rule.","s. 12 (2)"],
 ["You refuse to cooperate with a RIBO investigation.",true,"The code requires cooperation; not following the code is misconduct.","s. 14 rule 14; s. 15 (1) 8"],
 ["A broker regulator in another province finds you guilty of misconduct, and you don't tell RIBO.",true,"The code requires you to tell RIBO; not following the code is misconduct. The outside finding can also count in Ontario.","s. 14 rule 15; s. 15 (1) 8; s. 15.1"],
 ["As a director, you knowingly go along with your brokerage's misconduct.",true,"A director, officer, partner or principal broker who knowingly concurs is guilty of misconduct.","s. 15 (1) 13"],
 ["You pressure a buyer through a business relationship to give you their insurance.",true,"Coercion or undue influence to secure insurance business is misconduct.","s. 15 (1) 5"]
];

/* ---------- 5. deadlines and time limits. g = group ---------- */
const GROUPS=[["all","All"],["client","Client"],["trust","Trust money"],["ask","On written request"],["year","Calendar and year-end"],["ins","Insurance and capital"]];
const TL=[
 {g:"client",n:"Before",what:"Tell the person your fee, the part of the premium you keep and your total pay",when:"before placing the insurance or giving the service",s:"s. 12 (1)"},
 {g:"client",n:"21 days",what:"Give the client the policy or certificate of coverage, and send a copy to each insurer at the same time",when:"after placing the insurance",s:"s. 9 (1)"},
 {g:"trust",n:"3 banking days",what:"Deposit trust money (or invest it as allowed): as soon as practicable, and never knowingly later than this",when:"after the day it is received",s:"s. 16 (4)"},
 {g:"trust",n:"30 days or less",what:"Treasury bills you may hold trust money in",when:"term when issued",s:"s. 16 (5) 2"},
 {g:"trust",n:"1 year or less",what:"Short-term debt of non-financial corporations you may hold trust money in (top ratings only)",when:"term",s:"s. 16 (5) 5"},
 {g:"trust",n:"5 years",what:"Longest term for deposits and GICs holding trust money; they must be repayable on demand",when:"term, at most",s:"s. 16 (5) 1"},
 {g:"trust",n:"90 days",what:"Premiums receivable for longer than this don't count toward meeting trust obligations",when:"receivable for more than",s:"s. 16 (6) (c)"},
 {g:"ask",n:"30 days",what:"Account for all trust funds received",when:"after a written request from the Manager, Council or a committee",s:"s. 16 (7)"},
 {g:"ask",n:"30 days",what:"Give the Manager a current audited financial statement",when:"after a written request from the Manager, Council or a committee",s:"s. 17 (4)"},
 {g:"ask",n:"Any time",what:"Books and records can be inspected by the Manager, Council or a committee",when:"no notice period in the text",s:"s. 17 (3)"},
 {g:"year",n:"Monthly",what:"Record the monthly totals of trust assets and trust liabilities",when:"every month",s:"s. 17 (2) (d)"},
 {g:"year",n:"30 days",what:"Unlicensed insurer: sworn return to the Chief Executive Officer, and premium taxes to the Minister of Finance",when:"after the end of March, June, September and December",s:"s. 10 (3)"},
 {g:"year",n:"90 days",what:"Position report, as of the fiscal year-end",when:"after fiscal year-end",s:"s. 21 (1)"},
 {g:"year",n:"9 months",what:"Second position report, as of the day 6 months after year-end",when:"after your latest year-end",s:"s. 21 (2)"},
 {g:"year",n:"6 years",what:"Keep every record the regulation requires, for at least this period",when:"before the most recent fiscal year-end",s:"s. 17 (9)"},
 {g:"ins",n:"At all times",what:"Equity capital of at least the highest E&O or fidelity deductible, or $2,500 / $5,000, whichever is greater",when:"always",s:"s. 19"},
 {g:"ins",n:"30 days",what:"Cancellation or non-renewal of E&O or fidelity insurance takes effect",when:"after the Manager actually receives written notice",s:"s. 20 (3)"},
 {g:"ins",n:"That day",what:"Certificate of registration expires, unless the insurance was replaced or the Manager is satisfied",when:"when the cancellation takes effect",s:"s. 20 (4)"}
];

/* ---------- 6. practice ---------- */
const QZ=[
 {q:"A broker places a new policy for a client. By when must the client get the policy or a certificate of coverage?",
  o:["Within 7 days after placing","Within 21 days after placing","Within 30 days after placing","Within 90 days after placing"],a:1,
  yes:"Right: within 21 days.",no:"Not yet. Try again, or look at the steps.",
  steps:["Policy or certificate of coverage to the client within <b>21 days</b> after placing (s. 9 (1)).","At the same time, a copy goes to <b>each insurer</b> named on it (s. 9 (1)).","The certificate shows the insured's name and mailing address, the coverage, each insurer's full name and the amount with each (s. 9 (2))."]},
 {q:"A brokerage receives a client's premium cheque. What is the latest it may knowingly deposit it into the trust account?",
  o:["The same day","3 banking days after the day it is received","5 banking days after the day it is received","30 days after the day it is received"],a:1,
  yes:"Right: never knowingly later than 3 banking days.",no:"Not yet. Try again, or look at the steps.",
  steps:["Deposit (or invest as allowed) <b>as soon as practicable</b> (s. 16 (4) 1).","And never knowingly later than <b>3 banking days</b> after the day it is received (s. 16 (4) 2).","It may later be invested only in the kinds s. 16 (5) lists."]},
 {q:"For example: a corporation's highest deductible on its E&O and fidelity policies is $2,000. What equity capitalization must it keep at all times, at least?",
  o:["$2,000","$2,500","$5,000","$7,000"],a:2,
  yes:"Right: $5,000, the greater amount.",no:"Not yet. Try again, or look at the steps.",
  steps:["The rule takes the <b>greater</b> of two amounts (s. 19).","The highest deductible: $2,000 (this example's number).","For a corporation or partnership: <b>$5,000</b> (s. 19 (b)). For a sole proprietor it would be $2,500.","$5,000 is greater than $2,000, so the minimum is $5,000."]},
 {q:"What is the least E&O insurance (or approved financial guarantee) a brokerage must carry for any one occurrence?",
  o:["$1,000,000","$2,000,000","$3,000,000","$5,000,000"],a:2,
  yes:"Right: at least $3,000,000.",no:"Not yet. Try again, or look at the steps.",
  steps:["E&O with extended cover for fraudulent acts, or another guarantee the Manager approves: at least <b>$3,000,000</b> per occurrence (s. 20 (1)).","Fidelity insurance: at least <b>$100,000</b> per occurrence (s. 20 (2)).","A cancellation takes effect only <b>30 days</b> after the Manager actually receives written notice (s. 20 (3))."]},
 {q:"How long must records required by Reg. 991 be kept?",
  o:["2 years","5 years from the date of each record","At least the 6-year period before the most recent fiscal year-end","7 years after the broker retires"],a:2,
  yes:"Right: at least the 6-year period before the most recent fiscal year-end.",no:"Not yet. Try again, or look at the steps.",
  steps:["Records are kept for at least the <b>6-year period</b> before the member's <b>most recent fiscal year-end</b> (s. 17 (9)).","They may be in a bound or looseleaf book, or on an electronic or other device (s. 17 (6))."]},
 {q:"A brokerage's fiscal year-end is December 31. Within how long after that must it file its first position report?",
  o:["30 days","60 days","90 days","6 months"],a:2,
  yes:"Right: within 90 days.",no:"Not yet. Try again, or look at the steps.",
  steps:["First position report: within <b>90 days</b> after fiscal year-end, showing the position as of the year-end (s. 21 (1)).","Second one: within <b>9 months</b> after the year-end, as of the day <b>6 months</b> after the year-end (s. 21 (2))."]},
 {q:"What is the maximum fine for misconduct against a member who is an individual?",
  o:["$5,000","$25,000","$100,000","$250,000"],a:1,
  yes:"Right: $25,000 for an individual.",no:"Not yet. Try again, or look at the steps.",
  steps:["The maximum fine for misconduct is <b>$100,000</b> (s. 22).","If the member is an individual, the maximum is <b>$25,000</b> (s. 22)."]},
 {q:"A client wants auto insurance placed with an insurer not licensed under the Insurance Act. What may go to that insurer?",
  o:["All of the auto policy, with written consent","Only coverage above the minimum liability the Insurance Act requires","Only the minimum liability coverage","Nothing at all, ever"],a:1,
  yes:"Right: only the excess above the minimum liability coverage.",no:"Not yet. Try again, or look at the steps.",
  steps:["Auto insurance may go to an unlicensed insurer only <b>in excess of the minimum liability coverage</b> the Insurance Act requires (s. 10 (2)).","And only after the 3 gates: 4 risks told, written consent, and no sufficient insurance from licensed insurers (s. 10 (1)).","Then a sworn return within <b>30 days</b> after each quarter (s. 10 (3))."]}
];

/* ---------- styles: page variables only ---------- */
const CSS=`
.${P}root{display:flex;flex-direction:column;gap:22px}
.${P}root button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.${P}intro{margin:0;color:var(--muted);max-width:70ch}
.${P}sec{display:flex;flex-direction:column;gap:10px;scroll-margin-top:calc(var(--navh,110px) + 10px)}
.${P}h{margin:0;font:800 20px var(--display);color:var(--ink)} .${P}h4{margin:6px 0 0;font:700 17px var(--display)}
.${P}lead{margin:0;color:var(--muted);font-size:15px;max-width:70ch}
.${P}map .omsvg{aspect-ratio:1000/${MAPH}}
.${P}rem{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px}
.${P}rem li{background:var(--paper);border:1px solid var(--line);border-top:5px solid var(--accent);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:2px;min-width:0}
.${P}rem li.m{border-top-color:var(--c-com)} .${P}rem li.n{border-top-color:var(--c-hab)}
.${P}big{font:800 clamp(21px,6vw,27px)/1.1 var(--display);color:var(--ink);overflow-wrap:anywhere}
.${P}unit{font:700 14px var(--body);color:var(--muted)} .${P}what{font-size:14.5px;line-height:1.35} .${P}s{font:600 12.5px var(--mono);color:var(--muted)}
.${P}card{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px}
.${P}prog{margin:0;font:600 13px var(--mono);color:var(--muted)}
.${P}case{margin:0;font:600 18px/1.4 var(--body);min-height:4.2em}
.${P}btns{display:grid;grid-template-columns:1fr 1fr;gap:8px} .${P}btns .btn{min-height:48px}
.${P}btns .btn[disabled]{opacity:.5;cursor:default}
.${P}fb{border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:4px} .${P}fb:empty{display:none}
.${P}fb.ok{background:var(--ok-soft)} .${P}fb.bad{background:var(--bad-soft)} .${P}fb b{font:700 16px var(--display)} .${P}fb.ok b{color:var(--ok)} .${P}fb.bad b{color:var(--bad)}
.${P}next{align-self:flex-start;min-height:44px}
.${P}filt{display:flex;flex-wrap:wrap;gap:6px}
.${P}filt button{min-height:44px;padding:6px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:600 15px var(--body);cursor:pointer}
.${P}filt button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--card)}
.${P}fy{display:block;width:100%;max-width:560px;height:auto;background:var(--paper);border:1px solid var(--line);border-radius:12px}
.${P}fy text{fill:var(--ink);font-family:var(--body)} .${P}fy .b{font-weight:800;font-size:13px} .${P}fy .m{fill:var(--muted);font-size:11.5px;font-weight:600}
.${P}fy .trk{stroke:var(--line);stroke-width:4;stroke-linecap:round} .${P}fy .dot{fill:var(--accent)} .${P}fy .band{fill:var(--c-hab);opacity:.35}
.${P}tl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.${P}tl li{display:grid;grid-template-columns:minmax(6.5em,8.5em) 1fr;gap:12px;padding:10px 0;border-top:1px solid var(--line);align-items:start}
.${P}tl .n{font:800 18px/1.2 var(--display);color:var(--accent)} .${P}tl .w{display:flex;flex-direction:column;gap:2px} .${P}tl .wh{color:var(--muted);font-size:14.5px}
.${P}qz{display:flex;flex-direction:column;gap:14px}
@media (prefers-reduced-motion:no-preference){.${P}fb{animation:${P}in .25s ease}@keyframes ${P}in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}}
`;

/* ---------- the page ---------- */
function section(root,id,title,lead){const s=document.createElement("section");s.className=P+"sec";s.id=P+id;
  s.innerHTML=`<h3 class="${P}h">${esc(title)}</h3>${lead?`<p class="${P}lead">${esc(lead)}</p>`:""}`;root.appendChild(s);return s}

function remember(s){const ul=document.createElement("ul");ul.className=P+"rem";
  ul.innerHTML=REM.map(r=>`<li class="${r[4]}"><span class="${P}big">${esc(r[0])}</span>${r[1]?`<span class="${P}unit">${esc(r[1])}</span>`:""}<span class="${P}what">${esc(r[2])}</span><span class="${P}s">${esc(r[3])}</span></li>`).join("");s.appendChild(ul)}

function sorter(s){
  const d=document.createElement("div");d.className=P+"card";
  d.innerHTML=`<p class="${P}prog" aria-live="polite"></p><p class="${P}case"></p>
<div class="${P}btns"><button type="button" class="btn" data-v="1">Misconduct</button><button type="button" class="btn ghost" data-v="0">Not misconduct</button></div>
<div class="${P}fb" role="status"></div><button type="button" class="btn ghost ${P}next" hidden>Next situation</button>`;
  const q=x=>d.querySelector(x),btns=[...d.querySelectorAll("[data-v]")],fb=q("."+P+"fb"),nx=q("."+P+"next");
  let order=[],i=0,right=0;
  function start(){order=SORT.map((_,k)=>k);for(let k=order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]]}i=0;right=0;show()}
  function show(){const c=SORT[order[i]];q("."+P+"prog").textContent=`Situation ${i+1} of ${SORT.length} · ${right} right so far`;q("."+P+"case").textContent=c[0];
    btns.forEach(b=>{b.disabled=false});fb.className=P+"fb";fb.innerHTML="";nx.hidden=true}
  function answer(v){const c=SORT[order[i]],ok=(v===c[1]);if(ok)right++;btns.forEach(b=>{b.disabled=true});
    fb.className=P+"fb "+(ok?"ok":"bad");
    fb.innerHTML=`<b>${ok?"Right":"Not quite"}: ${c[1]?"it is misconduct.":"it is not misconduct."}</b><span>${esc(c[2])}</span><span class="${P}s">${esc(c[3])}</span>`;
    q("."+P+"prog").textContent=`Situation ${i+1} of ${SORT.length} · ${right} right so far`;
    nx.hidden=false;nx.textContent=i<SORT.length-1?"Next situation":`Done: ${right} of ${SORT.length} right. Start again`;nx.focus()}
  btns.forEach(b=>b.onclick=()=>{if(!b.disabled)answer(b.dataset.v==="1")});
  nx.onclick=()=>{if(i<SORT.length-1){i++;show()}else start();btns[0].focus()};
  start();s.appendChild(d)}

function fiscalYear(){ // 9 months drawn to scale on 80..340; the 6-year band is not to scale
  const X=d=>80+260*d/273,x90=X(90),x6=X(182.5);
  return `<svg class="${P}fy" viewBox="0 0 360 150" role="img" aria-label="After the fiscal year-end: position report within 90 days, as of the year-end; second report within 9 months, as of the day 6 months after year-end. Records cover the 6 years before the year-end.">
<rect class="band" x="10" y="62" width="64" height="16" rx="4"/><text class="b" x="72" y="50" text-anchor="end">6 years</text><text class="m" x="42" y="96" text-anchor="middle">records</text><text class="m" x="42" y="110" text-anchor="middle">kept</text>
<line class="trk" x1="80" y1="70" x2="340" y2="70"/>
<circle class="dot" cx="80" cy="70" r="7"/><circle class="dot" cx="${x90.toFixed(1)}" cy="70" r="7"/><circle class="dot" cx="${x6.toFixed(1)}" cy="70" r="7"/><circle class="dot" cx="340" cy="70" r="7"/>
<text class="b" x="80" y="34" text-anchor="middle">Year-end</text><text class="b" x="${x90.toFixed(1)}" y="50" text-anchor="middle">90 days</text><text class="b" x="${x6.toFixed(1)}" y="34" text-anchor="middle">6 months</text><text class="b" x="340" y="50" text-anchor="end">9 months</text>
<text class="m" x="${x90.toFixed(1)}" y="96" text-anchor="middle">file report 1</text><text class="m" x="${x90.toFixed(1)}" y="110" text-anchor="middle">(as of year-end)</text>
<text class="m" x="${(x6-6).toFixed(1)}" y="96">report 2 is as of</text><text class="m" x="${(x6-6).toFixed(1)}" y="110">this day</text>
<text class="m" x="340" y="128" text-anchor="end">file report 2</text><text class="m" x="340" y="142" text-anchor="end">s. 21 (2)</text><text class="m" x="10" y="142">s. 17 (9) · s. 21 (1)</text>
</svg>`}

function timeline(s){
  const d=document.createElement("div");d.className=P+"tlw";d.style.cssText="display:flex;flex-direction:column;gap:10px";
  d.innerHTML=`${fiscalYear()}<p class="xhint">After the fiscal year-end, left to right. The 9 months are roughly to scale; the 6-year band is not.</p>
<div class="${P}filt" role="group" aria-label="Show deadlines for">${GROUPS.map(([g,t],k)=>`<button type="button" data-g="${g}" aria-pressed="${k===0}">${esc(t)}</button>`).join("")}</div>
<ol class="${P}tl" aria-live="polite"></ol>`;
  const ol=d.querySelector("ol");
  function draw(g){ol.innerHTML=TL.filter(t=>g==="all"||t.g===g).map(t=>`<li><span class="n">${esc(t.n)}</span><span class="w"><span>${esc(t.what)}</span><span class="wh">${esc(t.when)}</span><span class="${P}s">${esc(t.s)}</span></span></li>`).join("");
    d.querySelectorAll("[data-g]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.g===g)))}
  d.querySelector("."+P+"filt").onclick=e=>{const b=e.target.closest("[data-g]");if(b)draw(b.dataset.g)};
  draw("all");s.appendChild(d)}

function map(s){
  const box=document.createElement("div");box.className=P+"map";s.appendChild(box);
  XPL.TOOLS.oapmap(box,{parts:MAP});
  const svg=box.querySelector(".omsvg"),t=box.querySelector(".omtitle"),all=box.querySelector('[data-m="all"]');
  if(svg)svg.setAttribute("aria-label","Map of Regulation 991. Choose a part to zoom in.");
  if(t)t.textContent="Reg. 991: the broker rulebook";
  if(all)all.textContent="Whole regulation"}

function render(host){
  if(!document.getElementById(P+"css")){const st=document.createElement("style");st.id=P+"css";st.textContent=CSS;document.head.appendChild(st)}
  const root=document.createElement("div");root.className=P+"root";host.appendChild(root);
  const intro=document.createElement("p");intro.className=P+"intro";
  intro.textContent="The rulebook under the Registered Insurance Brokers Act: who can be a broker, who runs a brokerage, how premium money is held in trust, the insurance and reports every brokerage needs, and what counts as misconduct. Sections 1 to 4, 11 and 13 are revoked.";
  root.appendChild(intro);
  map(section(root,"map","The whole regulation on one map","Tap a part to zoom in. The panel lists every rule in it with its section."));
  remember(section(root,"rem","Remember the numbers","Every day count, dollar amount and number in Reg. 991, with its section."));
  const st=section(root,"steps","Step by step","Press Play, or go one step at a time.");
  XP.forEach(x=>{const w=document.createElement("div");w.id=P+x.key;w.className=P+"sec";
    w.innerHTML=`<h4 class="${P}h4">${esc(x.title)}</h4>`;const h=document.createElement("div");w.appendChild(h);st.appendChild(w);XPL.mount(h,x)});
  sorter(section(root,"sort","Is this misconduct?","Read each situation and decide. Each answer shows the section that decides it."));
  timeline(section(root,"time","Every deadline and time limit","Choose a group, or see them all."));
  const qs=section(root,"quiz","Practice questions","");const qw=document.createElement("div");qw.className=P+"qz";qs.appendChild(qw);
  QZ.forEach(z=>{const b=document.createElement("div");qw.appendChild(b);XPL.quiz(b,z)})}

LAWS.add({id:ID,n:"4",data:{MAP} /* the map lines: the side panel shows them for a cited section */,title:"Regulation 991 (General)",sub:"R.R.O. 1990, Reg. 991",
 about:"Who can be a broker, the principal broker, trust accounts, records, E&O and fidelity amounts, position reports, the code of conduct and misconduct.",
 source:{t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), R.R.O. 1990, Reg. 991, sections 5 to 24",u:U},
 search:[
  {t:"Reg. 991 on one map",a:"Zoomable overview of Regulation 991, section by section.",at:"#"+P+"map"},
  {t:"Reg. 991 numbers to remember",a:"21 days, 3 banking days, 6 years, $3,000,000 E&O, $100,000 fidelity, $2,500 / $5,000, $25,000 / $100,000 fines.",at:"#"+P+"rem"},
  {t:"Trust account: how premium money moves",a:"Reg. 991, s. 16: deposit within 3 banking days, allowed investments, the 90-day rule, trust cheques.",at:"#"+P+"trust"},
  {t:"E&O, fidelity and equity capital",a:"Reg. 991, ss. 19 and 20: $3,000,000 E&O, $100,000 fidelity, 30 days' notice to the Manager.",at:"#"+P+"eo"},
  {t:"Placing with an unlicensed insurer",a:"Reg. 991, s. 10: 4 risks, written consent, quarterly sworn return within 30 days.",at:"#"+P+"unlic"},
  {t:"Principal broker",a:"Reg. 991, s. 7.2: who qualifies, notice in writing, deputies, duty to report.",at:"#"+P+"pb"},
  {t:"Is this misconduct? Sorter",a:"Reg. 991, s. 15: rebates, gifts, referral fees, registered name, claims delays.",at:"#"+P+"sort"},
  {t:"Referral fees: who may receive them",a:"Reg. 991, s. 15 (1) 12: the allowed list.",at:"#"+P+"sort"},
  {t:"Code of conduct (Reg. 991, s. 14)",a:"Integrity, competence, confidentiality, conflicts disclosed in writing, fees disclosed, cooperate with RIBO.",at:"#"+P+"map"},
  {t:"Reg. 991 deadlines and record keeping",a:"Position reports in 90 days and 9 months, records kept 6 years, 30-day written requests.",at:"#"+P+"time"},
  {t:"Reg. 991 practice questions",a:"8 questions with worked steps.",at:"#"+P+"quiz"}],
 render,
 _d:{MAP,MAPH,REM,XP,SORT,TL,QZ}});
})();
