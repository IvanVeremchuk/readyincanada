/* Law 3: the Registered Insurance Brokers Act (Ontario), R.S.O. 1990, c. R.19, as printed in RIBO's Consolidated Examinee Resource.
   Every rule, number and amount below carries its section. Plain words; the Act's own order. */
(function(){
"use strict";
if(!window.LAWS)return;
const SRC="https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf";
const src=t=>({t:"RIBO's Consolidated Examinee Resource, Dec 1, 2026 (PDF), Registered Insurance Brokers Act, "+t,u:SRC});
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

/* ---------- 1. the map: one part per group of sections, in the Act's order ---------- */
// r is filled in by layout(): two columns of 470, each row as tall as its fuller part.
const MAP=[
 {id:"reg",t:"Who must register",s:"s. 1–3",tone:"a",one:"Only a registered broker may act as one, or use the title",
  keys:["Must register","Exceptions (a)–(j)"],
  lines:[["An insurance broker: for pay, deals directly with the public about persons or property in Ontario, and sells, negotiates or arranges insurance, gives risk management help (claims help too), consults or advises, holds out as an insurance consultant, or reviews policies and gives advice.","s. 1"],
   ["In this Act, insurance and contracts do not include life insurance.","s. 1"],
   ["\"Public\" means everyone except insurers, insurance brokers, adjusters and agents.","s. 1"],
   ["No one may act as an insurance broker unless registered under this Act.","s. 2 (1)"],
   ["Exceptions: lawyers, accountants and actuaries in their profession; licensed agents and adjusters within their licence; brokers who deal only in reinsurance; people registered under the Travel Industry Act, 2002, for travel accident and sickness, baggage or trip cancellation insurance.","s. 2 (2)(a)–(e)"],
   ["More exceptions: a broker's employee doing only clerical or office work; a salaried employee who buys insurance for the employer and gets nothing from any agent, broker or insurer; a trustee under this Act; insurers and their staff who don't solicit, negotiate or arrange insurance; others exempted by regulation.","s. 2 (2)(f)–(j)"],
   ["Only a certificate holder may hold out as an insurance broker or as a certificate holder.","s. 3 (1)"],
   ["Only someone with a certificate as a registered insurance broker may use \"registered insurance broker\", R.I.B. (Ont.), C.A.I. (Ont.) or anything similar.","s. 3 (2)"]]},
 {id:"corp",t:"RIBO and members",s:"s. 4–5.1",tone:"b",one:"A corporation without shares; everyone it registers is a member",
  keys:["Resign in writing","Fee: 1 month"],
  lines:[["Registered Insurance Brokers of Ontario continues as a body corporate without share capital.","s. 4 (1)"],
   ["It can acquire, hold and sell property for the Act's purposes.","s. 4 (2)"],
   ["Its general purpose: to carry out the powers and duties the Act gives it.","s. 4 (3)"],
   ["Everyone RIBO registers is a member of RIBO.","s. 5 (1)"],
   ["An individual member can resign by filing a written resignation with the Manager; the registration is then cancelled.","s. 5 (2)"],
   ["The Manager can cancel a registration for an unpaid fee, after at least one month's written notice.","s. 5 (3)"],
   ["A former member is still under RIBO's jurisdiction for investigations and discipline about conduct while a member.","s. 5.1 (1)"],
   ["A suspended member is still under RIBO's jurisdiction for all purposes.","s. 5.1 (2)"]]},
 {id:"council",t:"The Council",s:"s. 6–8",tone:"b",one:"RIBO's board: 9 elected brokers and 4 public members today (the Act itself says 8 and 3)",
  keys:["Today: 9 + 4","The Act: 8 + 3","1/4 rule"],
  lines:[["The Council is RIBO's governing body and board of directors.","s. 6 (1)"],
   ["Subject to the regulations: 8 individual members elected by the members, and 3 non-members appointed by the Lieutenant Governor in Council. Today it is 9 and 4 (see below).","s. 6 (2)"],
   ["The size can be changed by regulation, but at least one quarter must be appointed non-members.","s. 6 (3)"],
   ["Today: 9 elected brokers and 4 public members appointed by the provincial government. This is the size that applies now, not the Act's 8 and 3.","O. Reg. 308/98"],
   ["When the Act came in, the first 8 member seats were appointed: 4 for three years, 4 for five years.","s. 6 (4)"],
   ["An appointee serves up to 4 years and can be reappointed once.","s. 6 (5)"],
   ["Who may vote for the Council: individual members who are registered and not behind on fees.","s. 7"],
   ["Every year the Council elects a President and one or more Vice-Presidents.","s. 8 (1)"],
   ["It appoints the Manager and other staff.","s. 8 (2)"],
   ["Quorum: a majority of the Council, including at least one non-member.","s. 8 (3)"]]},
 {id:"oversight",t:"Reports and by-laws",s:"s. 9–11",tone:"other",one:"FSRA's CEO looks in; a yearly report to members and the Minister",
  keys:["Report: 4 months","By-laws"],
  lines:[["The Chief Executive Officer (of FSRA) is deemed to have an interest in RIBO, for everyone brokers may serve.","s. 9 (1)"],
   ["RIBO gives the CEO the information and financial statements the CEO asks for, within a reasonable time.","s. 9 (2)"],
   ["Within 4 months after each financial year, RIBO gives its members and the Minister an annual report: financial statements and audit, complaints, discipline, applications, membership numbers, policy under review.","s. 10 (1)"],
   ["The CEO examines RIBO's affairs every year and reports to the Minister, who lays both reports before the Assembly.","s. 10 (2)"],
   ["The Council can pass by-laws, for example on fees, continuing education, standards of practice, certificates and hearing rules.","s. 11 (1)"],
   ["By-laws go to the CEO and are open to the public at RIBO's office.","s. 11 (2)"],
   ["A by-law signed by every Council member is as valid as one passed at a meeting.","s. 11 (3)"]]},
 {id:"qrc",t:"Registration",s:"s. 12–14",tone:"a",one:"The Manager issues; the Q and R Committee decides refusals",
  keys:["Notice + reasons","15 days"],
  lines:[["The Council must set up a Qualification and Registration Committee, one or more Complaints Committees and a Discipline Committee, and may add others.","s. 12 (1)"],
   ["The Lieutenant Governor in Council can appoint a panel of lay persons (not RIBO or Council members) who may sit on Complaints and Discipline Committees: up to 4 years, one reappointment.","s. 12 (2), (3)"],
   ["The Manager issues or renews a certificate for an applicant who qualifies and passed the exams, and sends every refusal the Manager proposes to the Committee.","s. 13 (1)"],
   ["The Committee decides who is eligible, and can require extra exams (with fees) or training.","s. 13 (2)"],
   ["It can direct the Manager to issue or to refuse.","s. 13 (3)"],
   ["It can review any member's qualifications and limit the certificate until set experience, courses or continuing education are done.","s. 13 (4)"],
   ["The Manager keeps the registers: every certificate and its terms, and every revocation, suspension, cancellation, expiry and renewal.","s. 13 (5)"],
   ["If the Committee proposes to refuse, the Manager serves a notice with written reasons on the applicant.","s. 14 (1)"],
   ["No such notice if the person's registration was suspended or revoked by the Discipline Committee.","s. 14 (2)"],
   ["The applicant gets a hearing by mailing or delivering a written request within 15 days after the notice is served. No request: the Committee may refuse.","s. 14 (3), (4)"],
   ["After the hearing: confirm the refusal; require exams or training, or both; or have the Manager register the applicant, with conditions.","s. 14 (7)"]]},
 {id:"complaints",t:"Complaints",s:"s. 15–16",tone:"a",one:"A written complaint, 2 weeks to answer, then refer it or not",
  keys:["2 weeks to answer","Refer or not"],
  lines:[["Each Complaints Committee: the Council sets the size, with at least one non-member appointed by the Lieutenant Governor in Council (to the Council or the lay panel).","s. 15 (1)"],
   ["The Council can appoint any individual member, and names the chair.","s. 15 (2), (4)"],
   ["No one on the Discipline Committee may sit on a Complaints Committee.","s. 15 (3)"],
   ["Quorum: a majority of the Committee.","s. 15 (5)"],
   ["It considers and investigates complaints about the conduct or actions of any member.","s. 16 (1)"],
   ["Before referring to Discipline: a written complaint is filed with the Manager, the member is told and gets at least 2 weeks to answer in writing, and all records are examined (or every reasonable effort is made).","s. 16 (1)"],
   ["Then it may refer all or part to the Discipline Committee, decide not to refer, or take other action that fits the Act, regulations and by-laws.","s. 16 (2)"]]},
 {id:"discipline",t:"Discipline",s:"s. 17–19",tone:"a",one:"Hears misconduct and incompetence, and sets the penalty",
  keys:["4 appointees","Panel 5, quorum 3"],
  lines:[["The Council sets the size, with at least 4 non-members appointed by the Lieutenant Governor in Council.","s. 17 (1)"],
   ["Its chair is a member of the Council.","s. 17 (3)"],
   ["The chair can assign a panel of 5 with 1 appointee. Quorum: 3, including an appointee. Decisions: a majority of those at the hearing.","s. 17 (4), (5)"],
   ["If the appointee can't go on, the others may finish the hearing.","s. 17 (6)"],
   ["It hears allegations when the Council or a Complaints Committee directs, and matters sent under sections 16 and 22.","s. 17 (7), 18 (1)"],
   ["It hears the evidence, finds the facts, decides if the allegations are proved, decides if that is misconduct or incompetence, then sets the penalty.","s. 18 (2)"],
   ["Misconduct: a conviction for an offence relevant to suitability as a broker, or misconduct as defined in the regulations.","s. 18 (3)"],
   ["Incompetence: while acting as a broker, a serious lack of knowledge, skill or judgment, or serious disregard for the welfare of a member of the public.","s. 18 (4)"],
   ["Penalties, alone or together: revoke; suspend for a stated period; restrict; reprimand (it may go on the register); a fine up to the maximum in the regulations, paid to the Treasurer of Ontario; suspend or postpone a penalty; repay the complainant's costs.","s. 18 (5)"],
   ["If the case should not have been started, RIBO may have to repay the member's costs.","s. 18 (6)"],
   ["Revoking, suspending or restricting takes effect at once, even during an appeal, unless the court orders otherwise.","s. 18 (7)"],
   ["The complainant gets a copy of a guilty decision.","s. 18 (8)"],
   ["The member can see the documents before the hearing; evidence is recorded; only members present for the whole hearing decide.","s. 19 (2), (5), (7)"],
   ["Panel members must not have taken part in investigating the matter.","s. 19 (3)"]]},
 {id:"incap",t:"Incapacity",s:"s. 20",tone:"other",one:"A board of inquiry, then a Q and R Committee hearing",
  keys:["Board: 2 + 1","Report: 5 days"],
  lines:[["Incapacitated member: a physical or mental condition that makes it desirable to stop or restrict the member's business, for the public or the member.","s. 1"],
   ["The Manager inquires and reports to the Council, which may (after notice to the member) appoint a board of inquiry: at least 2 RIBO members and 1 Council member appointed by the Lieutenant Governor in Council.","s. 20 (1)"],
   ["The board can require a physical or mental exam; if the member refuses, it can suspend the certificate until they comply.","s. 20 (2)"],
   ["The board reports to the Council; the member gets a copy. If the evidence warrants, the Council sends it to the Q and R Committee for a hearing, and may suspend the certificate until it is final.","s. 20 (3)"],
   ["A doctor's report is served at least 5 days before the hearing (if RIBO needs it) or before it is introduced (if the member needs it).","s. 20 (5)"],
   ["After the hearing: if incapacitated, revoke, suspend, or attach terms and conditions.","s. 20 (6)"]]},
 {id:"appeal",t:"Appeals, restoring",s:"s. 21–22",tone:"other",one:"Appeal to court; apply any time to get a certificate back",
  keys:["Divisional Court","Any time"],
  lines:[["Any party to a Discipline or Q and R Committee proceeding can appeal to the Divisional Court.","s. 21 (1)"],
   ["On law, fact or both. The court can confirm or cancel the decision, use the Committee's powers, or send it back for a new hearing.","s. 21 (2)"],
   ["A person whose certificate was revoked or suspended for cause can apply in writing to the Manager at any time.","s. 22 (1)"],
   ["The Manager sends it to the Discipline Committee, or to the Q and R Committee if it was for incapacity. That committee holds a hearing and reports to the Council and the former member.","s. 22 (2)"]]},
 {id:"invest",t:"Investigations",s:"s. 23–25",tone:"other",one:"Court orders, trustees, investigators and search warrants",
  keys:["Stop orders","Trustee","Warrants"],
  lines:[["If someone doesn't comply with the Act, RIBO can ask a Superior Court judge for an order to comply; appeal to the Divisional Court.","s. 23"],
   ["Without notice, if RIBO shows possible misconduct involving that property, a judge can order that property a member holds not be paid out or dealt with.","s. 24 (1)"],
   ["If a business is neglected, clients aren't protected, or trust funds were converted, a judge can appoint a trustee to preserve, carry on or wind up the business.","s. 24 (2)"],
   ["The Manager (or a designate), on reasonable and probable grounds, can appoint investigators of misconduct or incompetence.","s. 25 (1)"],
   ["If trust funds are involved, the investigators include 2 people representing the insurers.","s. 25 (2)"],
   ["Investigators can enter business premises at any reasonable time and examine records.","s. 25 (3)"],
   ["No one may obstruct them, or hide or destroy records.","s. 25 (4)"],
   ["A justice of the peace can order a search; entry between sunrise and sunset unless night is authorized.","s. 25 (5)"],
   ["Records can be taken for copying, with a receipt, and returned promptly.","s. 25 (6)"],
   ["The Manager reports the results to the Council or a committee.","s. 25 (8)"]]},
 {id:"service",t:"Secrecy and service",s:"s. 26–31",tone:"other",one:"Keep it confidential; mail counts on the 5th day",
  keys:["Mail: 5th day","Address: 1 year"],
  lines:[["Everyone working under the Act keeps matters secret, except as the Act needs, to their lawyer, or with consent.","s. 26 (1)"],
   ["They can't be made to testify about it in a civil suit.","s. 26 (2)"],
   ["What is given to the Manager, Council or a committee about a member or applicant can't be used as evidence in that person's own civil action.","s. 26 (3)"],
   ["Every member keeps an Ontario mailing address, fit for registered mail, registered with the Manager.","s. 28 (1)"],
   ["Service at that address counts as personal service.","s. 28 (2)"],
   ["Mail is deemed served on the 5th day after mailing, unless the person, in good faith, didn't get it for reasons beyond their control.","s. 29 (1)"],
   ["For 1 year after leaving, a former member's registered address stays the last known address, unless a new one is registered.","s. 29 (2)"],
   ["Committee members can administer oaths.","s. 29 (3)"],
   ["A statement from the Manager's records, certified under seal, is evidence in court.","s. 30"],
   ["No damages action against RIBO, the Council, committees or staff for acts done in good faith.","s. 31"]]},
 {id:"trust",t:"Trust funds",s:"s. 32–33",tone:"a",one:"Money for insurers or clients is held in trust",
  keys:["Deemed trust","No pledging"],
  lines:[["Money a member receives, or is owed, for insurers from the public, or for the public from insurers, is deemed to be trust funds.","s. 32 (1)"],
   ["A member can't assign, pledge, mortgage or charge it, whether received yet or not.","s. 32 (2)"],
   ["Any such charge is void against the money's beneficial owner.","s. 32 (3)"],
   ["No wilful falsification of a register, and no false certificate.","s. 33 (1)"],
   ["No getting yourself or anyone registered by false or fraudulent statements.","s. 33 (2)"]]},
 {id:"offence",t:"Offences",s:"s. 34",tone:"a",one:"Breaking any rule of the Act is an offence",
  keys:["$100,000","Corp: $200,000","5 years"],
  lines:[["Anyone who breaks a provision of the Act commits an offence, and so does a director, officer or partner who knowingly agrees.","s. 34 (1)"],
   ["On conviction: a fine of up to $100,000, or jail for up to 6 months, or both.","s. 34 (1)"],
   ["The Act prints “a fine of $100,000”. That is the most a court can set, not a fixed amount.","Provincial Offences Act, s. 59 (1)"],
   ["A corporation: a maximum of $200,000, in place of the $100,000.","s. 34 (2)"],
   ["No proceeding can start more than 5 years after the matter arose.","s. 34 (3)"],
   ["Separate from this: a Discipline Committee fine, up to the maximum the regulations set.","s. 18 (5)(e), 35 (l)"]]},
 {id:"regs",t:"Regulations",s:"s. 35–36",tone:"other",one:"Regulations fill in the details; older licences carried over",
  keys:["Misconduct defined","Oct 1, 1981"],
  lines:[["The Lieutenant Governor in Council can make regulations on, among other things: Council elections and size; certificates; standards of practice; defining misconduct and a code of conduct; continuing education; maximum discipline fines; trust accounts; audits; financial guarantees; errors and omissions insurance; minimum equity; sale and ownership of brokers; exemptions.","s. 35"],
   ["A person licensed as an agent or broker under the Insurance Act before October 1, 1981, who was an insurance broker under this Act, is deemed registered.","s. 36"]]}
];
// the same sums the map tool uses to place text, so each part is tall enough for its words and chips
const wrapN=(s,n)=>{const out=[];let l="";s.split(" ").forEach(w=>{if(l&&(l+" "+w).length>n){out.push(l);l=w}else l=l?l+" "+w:w});if(l)out.push(l);return out};
function need(p){const w=470,hf=34,of=24,cf=21;let yy=52+(wrapN(p.t,Math.floor((w-48)/(hf*.6))).length-1)*hf*1.1+14+wrapN(p.one,Math.floor((w-48)/(of*.5))).length*of*1.25;
 if(!p.keys.length)return yy+40;let cx=24,cy=yy+20;p.keys.forEach(k=>{const cw=k.length*cf*.52+26;if(cx+cw>w-24){cx=24;cy+=50}cx+=cw+10});return Math.ceil(cy+40+44)}
function layout(){let y=100;for(let i=0;i<MAP.length;i+=2){const row=MAP.slice(i,i+2),h=Math.max(...row.map(need));row.forEach((p,j)=>p.r=[j?510:20,y,470,h]);y+=h+20}return y}
const MAPH=layout();

/* ---------- 2. remember: every number, with its section ---------- */
const NUMS=[
 {g:"Time limits",c:[["15 days","to ask in writing for a hearing after a refusal notice is served","s. 14 (3)"],
  ["2 weeks","at least, for a member to answer a complaint in writing","s. 16 (1)(a)"],
  ["1 month","written notice, at least, before cancelling for an unpaid fee","s. 5 (3)"],
  ["4 months","after the financial year: annual report to members and the Minister","s. 10 (1)"],
  ["5th day","after mailing: when a mailed notice counts as served","s. 29 (1)"],
  ["1 year","a former member's registered address stays the last known address","s. 29 (2)"],
  ["5 days","at least, to serve a doctor's report before an incapacity hearing","s. 20 (5)"],
  ["5 years","no offence proceeding after this, from when the matter arose","s. 34 (3)"]]},
 {g:"Offences",c:[["$100,000","the most a person can be fined on conviction, or jail, or both","s. 34 (1)"],
  ["6 months","the most jail on conviction","s. 34 (1)"],
  ["$200,000","the most for a corporation","s. 34 (2)"]]},
 {g:"Who sits where",c:[["9 + 4","Council today: 9 elected brokers + 4 public members","O. Reg. 308/98"],
  ["8 + 3","Council in the Act itself, before any change by regulation: 8 elected brokers + 3 appointed non-members","s. 6 (2)"],
  ["1/4","at least this share of the Council are appointed non-members, if its size changes","s. 6 (3)"],
  ["4 years","the longest term for an appointee, then one reappointment","s. 6 (5), 12 (3)"],
  ["1","appointed non-member, at least, on every Complaints Committee","s. 15 (1)"],
  ["4","appointed non-members, at least, on the Discipline Committee","s. 17 (1)"],
  ["5 / 3","Discipline panel of 5; quorum 3; an appointee in both","s. 17 (4), (5)"],
  ["2 + 1","board of inquiry: at least 2 RIBO members + 1 appointed Council member","s. 20 (1)"],
  ["2","people representing the insurers, on a trust funds investigation","s. 25 (2)"]]},
 {g:"A date",c:[["Oct 1, 1981","licensed as agent or broker before this date: deemed registered","s. 36"]]}
];

/* ---------- 3. step-by-step pictures ---------- */
const P=(tone)=>({kind:"person",tone}),T=(size,tone)=>tone?{kind:"text",size,tone}:{kind:"text",size},B=(w,h,tone)=>tone?{kind:"box",w,h,tone}:{kind:"box",w,h};
const row=(ids,y,x0,dx)=>Object.fromEntries(ids.map((id,i)=>[id,[x0+dx*i,y]]));
const M8=["m1","m2","m3","m4","m5","m6","m7","m8"],M9=M8.concat("m9"),G4=["g1","g2","g3","g4"];

const SEATS={id:"rib-seats",title:"Who sits where: the Council and the committees",
 height:250,
 parts:Object.assign({head:T("l"),sub:T("s"),num:T("m","a"),foot:T("s"),bx1:B(150,44,"b"),bx2:B(150,44,"a"),ne:T("l")},
  Object.fromEntries(M9.map(id=>[id,P("a")])),{g1:P("other"),g2:P("other"),g3:P("other"),g4:P("other")}),
 steps:[
  {say:"The Council is RIBO's governing body and its board of directors. It manages RIBO's affairs.",
   on:Object.assign({head:[180,36,"The Council"],sub:[180,64,"RIBO's board of directors · s. 6 (1)"]},row(M8,135,40,40),row(["g1","g2","g3"],200,140,40))},
  {say:"In the Act itself, 8 seats are for individual brokers who are RIBO members, elected by the members.",
   on:Object.assign({head:[180,36,"8 elected"],sub:[180,64,"individual members · s. 6 (2)(a)"]},row(M8,135,40,40))},
  {say:"And 3 seats are for people who are not RIBO members, appointed by the Lieutenant Governor in Council.",
   on:Object.assign({head:[180,36,"3 appointed"],sub:[180,64,"not RIBO members · s. 6 (2)(b)"]},row(M8,135,40,40),row(["g1","g2","g3"],200,140,40))},
  {say:"The size can be changed by regulation. Then at least one quarter must still be appointed non-members.",
   on:Object.assign({head:[180,36,"At least 1/4"],sub:[180,64,"appointed non-members · s. 6 (3)"]},row(M8,135,40,40),row(["g1","g2","g3"],200,140,40))},
  {say:"Today the Council has 9 elected brokers and 4 public members appointed by the provincial government. These are the numbers that apply now.",
   on:Object.assign({head:[180,36,"Today: 9 + 4"],sub:[180,64,"O. Reg. 308/98"]},row(M9,135,20,40),row(G4,200,120,40))},
  {say:"Quorum: a majority of the Council, and at least one of them must be a non-member.",
   on:Object.assign({head:[180,36,"Quorum"],sub:[180,64,"a majority · s. 8 (3)"]},row(M9,125,20,40),row(G4,185,120,40),{foot:[180,238,"including at least 1 non-member"]})},
  {say:"An appointee serves up to 4 years, and can be reappointed once.",
   on:Object.assign({head:[180,36,"Up to 4 years"],sub:[180,64,"then 1 reappointment · s. 6 (5)"]},row(["g1","g2","g3"],145,140,40))},
  {say:"Each Complaints Committee: the Council sets the size, but at least 1 member is an appointed non-member.",
   on:{head:[180,36,"Complaints Committee"],sub:[180,64,"s. 15 (1)"],g1:[180,140],num:[180,205,"at least 1 appointee"]}},
  {say:"No one on the Discipline Committee may also sit on a Complaints Committee.",
   on:{head:[180,36,"Never both"],sub:[180,64,"s. 15 (3)"],bx1:[92,140,"Complaints"],bx2:[268,140,"Discipline"],ne:[180,148,"≠"]}},
  {say:"The Discipline Committee: at least 4 appointed non-members. Its chair is a member of the Council.",
   on:Object.assign({head:[180,36,"Discipline Committee"],sub:[180,64,"s. 17 (1), (3)"]},row(["g1","g2","g3","g4"],140,120,40),{num:[180,205,"at least 4 appointees"]})},
  {say:"For a hearing, the chair can assign a panel of 5 members, and 1 of them is an appointee.",
   on:Object.assign({head:[180,36,"Hearing panel: 5"],sub:[180,64,"s. 17 (4)"]},row(["m1","m2","m3","m4"],140,80,50),{g1:[290,140],num:[180,205,"1 of the 5 is an appointee"]})},
  {say:"Quorum is 3 of the panel, including an appointee. Each decision needs a majority of the members at the hearing.",
   on:Object.assign({head:[180,36,"Quorum: 3"],sub:[180,64,"s. 17 (5)"]},row(["m1","m2"],140,130,50),{g1:[230,140],num:[180,205,"including an appointee"]})},
  {say:"For a possible incapacity, a board of inquiry: at least 2 RIBO members, plus 1 Council member appointed by the Lieutenant Governor in Council.",
   on:Object.assign({head:[180,36,"Board of inquiry"],sub:[180,64,"s. 20 (1)"]},row(["m1","m2"],140,130,50),{g1:[230,140],num:[180,205,"at least 2 + 1"]})}],
 quiz:{q:"A Discipline Committee panel starts a hearing. What is its quorum?",
  o:["2 members","3 members, including an appointee","5 members, all brokers","A majority of the Council"],a:1,
  yes:"Right: 3, and one of them is an appointee.",no:"Not yet. Try again, or look at the steps.",
  steps:["The chair can assign a <b>panel of 5</b>, with 1 appointee of the Lieutenant Governor in Council. <span class=\"xsec\">s. 17 (4)</span>","<b>3</b> of the panel, including an appointee, are a quorum. <span class=\"xsec\">s. 17 (5)</span>","Decisions need a majority of the members at the hearing. <span class=\"xsec\">s. 17 (5)</span>"]},
 note:"Purple: RIBO members (brokers). Orange: people appointed by the Lieutenant Governor in Council who are not RIBO members. Where the Act gives no number, the picture shows only the minimum.",
 source:src("sections 6, 8, 15, 17 and 20")};

const COMPLAINT={id:"rib-complaint",title:"From a complaint to a discipline decision",
 height:240,
 parts:{head:T("l"),sub:T("s"),foot:T("s"),num:T("m","a"),pC:P("other"),pM:P("a"),doc:B(120,40,"other"),mgr:B(116,40,"b"),cc:B(170,44,"b"),
  o1:B(116,40,"a"),o2:B(116,40,"plain"),o3:B(116,40,"b"),pa1:P("a"),pa2:P("a"),pa3:P("a"),pa4:P("a"),pg:P("other"),
  r1:B(320,32,"a"),r2:B(320,32,"a"),r3:B(320,32,"a"),r4:B(320,32,"a"),
  k1:B(164,32,"a"),k2:B(164,32,"a"),k3:B(164,32,"a"),k4:B(164,32,"b"),k5:B(164,32,"b"),k6:B(164,32,"b"),k7:B(164,32,"b"),court:B(200,44,"other")},
 steps:[
  {say:"Someone has a complaint about a broker. To go to discipline, it must be written and filed with RIBO's Manager.",
   on:{head:[180,36,"A written complaint"],pC:[46,150],doc:[164,150,"Complaint"],mgr:[294,150,"Manager"],foot:[180,214,"filed with the Manager · s. 16 (1)(a)"]}},
  {say:"The Complaints Committee tells the broker, and gives at least 2 weeks to explain in writing.",
   on:{head:[180,36,"At least 2 weeks"],pM:[64,140],cc:[248,140,"Complaints"],foot:[180,214,"to answer in writing · s. 16 (1)(a)"]}},
  {say:"It examines all the records about the complaint, or makes every reasonable effort to.",
   on:{head:[180,36,"Records checked"],cc:[180,130,"Complaints"],foot:[180,214,"all records and documents · s. 16 (1)(b)"]}},
  {say:"Then it decides: refer the matter to the Discipline Committee, don't refer it, or take other action that fits the Act.",
   on:{head:[180,36,"Three choices"],cc:[180,90,"Complaints"],o1:[60,160,"Refer"],o2:[180,160,"Don't refer"],o3:[300,160,"Other"],foot:[180,218,"s. 16 (2)"]}},
  {say:"Referred: the chair of the Discipline Committee can assign a panel of 5. One of them is an appointee of the Lieutenant Governor in Council.",
   on:Object.assign({head:[180,36,"Panel of 5"],sub:[180,64,"s. 17 (4)"]},row(["pa1","pa2","pa3","pa4"],140,80,50),{pg:[290,140],num:[180,205,"1 of the 5 is an appointee"]})},
  {say:"Quorum is 3, including an appointee. Every decision needs a majority of the members at the hearing.",
   on:Object.assign({head:[180,36,"Quorum: 3"],sub:[180,64,"s. 17 (5)"]},row(["pa1","pa2"],140,130,50),{pg:[230,140],num:[180,205,"majority decides"]})},
  {say:"At the hearing: find the facts, decide if the allegations are proved, decide if that is misconduct or incompetence, then set the penalty.",
   on:{head:[180,30,"The hearing"],r1:[180,70,"1  Find the facts"],r2:[180,110,"2  Proved?"],r3:[180,150,"3  Misconduct or incompetence?"],r4:[180,190,"4  The penalty"],foot:[180,230,"s. 18 (2)"]}},
  {say:"Guilty? It can revoke, suspend, restrict, reprimand, fine, suspend or postpone the penalty, or have the member repay the complainant's costs. Or any mix.",
   on:{head:[180,30,"Penalties"],k1:[92,64,"Revoke"],k2:[268,64,"Suspend"],k3:[92,104,"Restrict"],k4:[268,104,"Reprimand"],k5:[92,144,"Fine"],k6:[268,144,"Postpone"],k7:[92,184,"Repay costs"],foot:[180,230,"or any mix · s. 18 (5)"]}},
  {say:"A revocation, suspension or restriction takes effect at once, even if the member appeals, unless the court orders otherwise.",
   on:{head:[180,30,"Takes effect at once"],sub:[180,56,"even during an appeal · s. 18 (7)"],k1:[180,104,"Revoke"],k2:[180,144,"Suspend"],k3:[180,184,"Restrict"]}},
  {say:"When the member is found guilty, the person who complained gets a copy of the decision.",
   on:{head:[180,36,"A copy to them"],pC:[100,140],doc:[230,140,"Decision"],foot:[180,214,"s. 18 (8)"]}},
  {say:"Any party can appeal to the Divisional Court, on the law, the facts, or both.",
   on:{head:[180,36,"Appeal"],court:[180,130,"Divisional Court"],foot:[180,200,"law, facts or both · s. 21"]}}],
 quiz:{q:"Which of these can a Complaints Committee NOT do?",
  o:["Refer the matter to the Discipline Committee","Decide not to refer it","Revoke the broker's certificate","Take other action that fits the Act"],a:2,
  yes:"Right: revoking is a Discipline Committee penalty.",no:"Not yet. Try again, or look at the steps.",
  steps:["A Complaints Committee can refer, not refer, or take other action that fits the Act, regulations and by-laws. <span class=\"xsec\">s. 16 (2)</span>","Revoking a certificate is a penalty the <b>Discipline Committee</b> orders after a finding of misconduct or incompetence. <span class=\"xsec\">s. 18 (5)(a)</span>"]},
 note:"The picture shows only what the Act says. Misconduct itself is defined in the regulations (s. 18 (3)).",
 source:src("sections 16 to 18 and 21")};

const DAYS=Array.from({length:15},(_,i)=>"d"+(i+1));
const REFUSE={id:"rib-refuse",title:"Refused registration: the road to a hearing",
 height:236,
 parts:Object.assign({head:T("l"),sub:T("s"),foot:T("s"),num:T("l","a"),pA:P("a"),mgr:B(112,40,"b"),cert:B(116,40,"a"),qrc:B(190,44,"b"),note:B(190,40,"other"),no:B(190,44,"other"),
  c1:B(320,36,"other"),c2:B(320,36,"a"),c3:B(320,36,"b"),dc:B(170,44,"a"),court:B(200,44,"other")},Object.fromEntries(DAYS.map(id=>[id,B(18,30,"a")]))),
 steps:[
  {say:"An applicant who qualifies and has passed the exams: the Manager issues the certificate.",
   on:{head:[180,36,"Qualified: issued"],pA:[44,140],mgr:[170,140,"Manager"],cert:[296,140,"Certificate"],foot:[180,210,"s. 13 (1)"]}},
  {say:"If the Manager proposes to refuse, the Manager must send the application to the Qualification and Registration Committee.",
   on:{head:[180,36,"Manager refers it"],mgr:[90,130,"Manager"],qrc:[250,130,"Q & R Committee"],foot:[180,210,"every proposed refusal · s. 13 (1)"]}},
  {say:"If the Committee proposes to refuse, the Manager serves the applicant a notice with written reasons.",
   on:{head:[180,36,"Notice served"],pA:[60,140],note:[230,140,"Notice + reasons"],foot:[180,210,"s. 14 (1)"]}},
  {say:"The applicant has 15 days after the notice is served to mail or deliver a written request for a hearing.",
   on:Object.assign({head:[180,36,"Ask for a hearing"]},row(DAYS,110,26,22),{num:[180,170,"15 days"],foot:[180,210,"in writing · s. 14 (3)"]})},
  {say:"No request in time? Then the Committee may refuse the application.",
   on:{head:[180,36,"No request"],no:[180,130,"May refuse"],foot:[180,210,"s. 14 (4)"]}},
  {say:"After the hearing, the Committee does one of three things: confirms the refusal, requires exams or training first, or has the Manager register the applicant, with conditions if it sees fit.",
   on:{head:[180,30,"After the hearing"],c1:[180,76,"Confirm the refusal"],c2:[180,122,"Exams or training first"],c3:[180,168,"Register, with conditions"],foot:[180,218,"s. 14 (7)"]}},
  {say:"Exception: if the Discipline Committee suspended or revoked the person's registration, this notice rule does not apply.",
   on:{head:[180,36,"Exception"],dc:[180,124,"Discipline"],sub:[180,176,"suspended or revoked earlier"],foot:[180,210,"no notice needed · s. 14 (2)"]}},
  {say:"Any party can appeal the Committee's decision to the Divisional Court.",
   on:{head:[180,36,"Appeal"],court:[180,130,"Divisional Court"],foot:[180,200,"s. 21 (1)"]}}],
 quiz:{q:"The Committee proposes to refuse a certificate, and the notice is served. The applicant does nothing for 20 days. What can happen?",
  o:["The Manager must issue the certificate","The Committee may refuse the application","A hearing is held anyway","The applicant gets another 15 days"],a:1,
  yes:"Right: the Committee may refuse.",no:"Not yet. Try again, or look at the steps.",
  steps:["The notice tells the applicant they can have a hearing by asking in writing <b>within 15 days</b> after it is served. <span class=\"xsec\">s. 14 (3)</span>","20 days passed with no request.","So the Committee <b>may refuse</b> the application. <span class=\"xsec\">s. 14 (4)</span>"]},
 note:"Q & R Committee: the Qualification and Registration Committee.",
 source:src("sections 13, 14 and 21")};

const INCAP={id:"rib-incap",title:"Incapacity: from the Manager to a hearing",
 height:236,
 parts:{head:T("l"),sub:T("s"),foot:T("s"),num:T("l","a"),mgr:B(112,40,"b"),cncl:B(130,44,"b"),b1:P("a"),b2:P("a"),b3:P("other"),pM:P("a"),
  exam:B(220,40,"other"),susp:B(220,40,"other"),rep:B(130,40,"other"),qrc:B(190,44,"b"),c1:B(300,36,"other"),c2:B(300,36,"other"),c3:B(300,36,"other"),dc:B(150,40,"plain")},
 steps:[
  {say:"An incapacitated member has a physical or mental condition that makes it desirable, for the public or the member, to stop or limit their business.",
   on:{head:[180,36,"Incapacitated"],sub:[180,64,"s. 1"],pM:[180,135],foot:[180,200,"stop or limit their business?"]}},
  {say:"The Manager gets information that a member may be incapacitated. The Manager looks into it and reports to the Council.",
   on:{head:[180,36,"Manager inquires"],mgr:[90,130,"Manager"],cncl:[270,130,"Council"],foot:[180,200,"s. 20 (1)"]}},
  {say:"After notice to the member, the Council may appoint a board of inquiry: at least 2 RIBO members and 1 Council member appointed by the Lieutenant Governor in Council.",
   on:{head:[180,36,"Board of inquiry"],sub:[180,64,"s. 20 (1)"],b1:[130,135],b2:[180,135],b3:[230,135],num:[180,205,"2 + 1"]}},
  {say:"The board can require a physical or mental exam. If the member refuses, the board can suspend the certificate until they comply.",
   on:{head:[180,36,"An exam"],exam:[180,100,"Medical exam"],susp:[180,150,"Refuses? Suspended"],foot:[180,206,"until they comply · s. 20 (2)"]}},
  {say:"The board reports to the Council, and gives the member a copy, with any medical report.",
   on:{head:[180,36,"Report"],rep:[90,130,"Report"],cncl:[270,130,"Council"],foot:[180,200,"a copy to the member · s. 20 (3)"]}},
  {say:"If the evidence warrants it, the Council sends the matter to the Qualification and Registration Committee for a hearing. It may suspend the certificate until the question is final.",
   on:{head:[180,36,"A hearing"],cncl:[80,130,"Council"],qrc:[250,130,"Q & R Committee"],foot:[180,200,"may suspend until final · s. 20 (3)"]}},
  {say:"A doctor's report must be served at least 5 days before the hearing if RIBO needs it, or 5 days before it is used if the member needs it.",
   on:{head:[180,36,"Doctor's report"],num:[180,120,"5 days"],sub:[180,150,"at least, before"],foot:[180,200,"s. 20 (5)"]}},
  {say:"After the hearing, the Committee decides if the member is incapacitated. If so: revoke, suspend, or attach terms and conditions.",
   on:{head:[180,30,"Incapacitated?"],c1:[180,76,"Revoke"],c2:[180,122,"Suspend"],c3:[180,168,"Terms and conditions"],foot:[180,218,"s. 20 (6)"]}},
  {say:"To get the certificate back later, apply to the Manager. For incapacity, the Q and R Committee hears it, not the Discipline Committee.",
   on:{head:[180,36,"Getting it back"],qrc:[180,110,"Q & R Committee"],dc:[180,166,"not Discipline"],foot:[180,214,"s. 22"]}}],
 note:"Q & R Committee: the Qualification and Registration Committee.",
 source:src("sections 1, 20 and 22")};

/* ---------- 4. tools: "allowed without registering?" and "who decides?" ---------- */
// ok = allowed without being a registered broker under this Act
const CASES=[
 {q:"Priya isn't registered with RIBO. She helps an Ontario family choose and buy home insurance, and the insurer pays her a commission.",ok:false,why:"Being paid to arrange insurance for the public is acting as an insurance broker. Only a registered broker may do that.",sec:"s. 1, 2 (1)"},
 {q:"Daniel calls himself an \"insurance consultant\". For a fee, he reviews a company's insurance policies and tells it what to change.",ok:false,why:"Reviewing policies and advising on insurance for pay is in the Act's definition of an insurance broker, whatever he calls himself.",sec:"s. 1, 2 (1)"},
 {q:"Sofia is a lawyer. While handling a client's legal case, she explains what the client's insurance policy covers.",ok:true,why:"Lawyers, accountants and actuaries are exempt while acting in their professional capacity.",sec:"s. 2 (2)(a)"},
 {q:"Maria is a licensed insurance AGENT (an agent represents an insurance company; her licence comes from the Insurance Act, through FSRA). She sells that company's policies, as her licence allows.",ok:true,why:"An agent licensed under the Insurance Act is exempt while acting within the licence.",sec:"s. 2 (2)(b)"},
 {q:"Kevin is a licensed insurance ADJUSTER (an adjuster investigates and settles claims; his licence comes from the Insurance Act). He works on a client's claim, as his licence allows.",ok:true,why:"An adjuster licensed under the Insurance Act is exempt while acting within the licence.",sec:"s. 2 (2)(c)"},
 {q:"Atlas Re is a REINSURANCE broker: it only places insurance for insurance companies, never for the public.",ok:true,why:"Anyone who acts solely as a reinsurance broker is exempt.",sec:"s. 2 (2)(d)"},
 {q:"Sunway Travel is a travel agency registered under the Travel Industry Act, 2002. It sells a customer trip cancellation insurance with a holiday.",ok:true,why:"A registered travel seller is exempt for travel accident and sickness, baggage and trip cancellation insurance.",sec:"s. 2 (2)(e)"},
 {q:"Emma works at a registered brokerage. She only files papers, answers the phone and books appointments: office work.",ok:true,why:"An employee of a registered broker doing only clerical or administrative work in the office is exempt.",sec:"s. 2 (2)(f)"},
 {q:"Emma, still not registered, now starts talking clients through their coverage options and quoting prices.",ok:false,why:"The exemption covers office work only. Negotiating insurance with clients is acting as a broker.",sec:"s. 2 (2)(f)"},
 {q:"Grace is on salary at a manufacturing company. Part of her job is buying the company's own insurance. No insurer, agent or broker pays her anything.",ok:true,why:"A regular salaried employee arranging the employer's own insurance is exempt if no agent, broker or insurer pays her.",sec:"s. 2 (2)(g)"},
 {q:"Grace now also accepts a commission from the insurer for placing her company's insurance.",ok:false,why:"The exemption is lost once she takes compensation, a commission or anything of value from an agent, broker or insurer.",sec:"s. 2 (2)(g)"},
 {q:"Tom works for an insurance company in its claims department. He never sells, negotiates or arranges insurance.",ok:true,why:"An insurer's employee, officer or director is exempt if not soliciting, negotiating or procuring insurance.",sec:"s. 2 (2)(i)"},
 {q:"A trustee appointed under the RIB Act takes over a broker's business for a while.",ok:true,why:"A trustee appointed under this Act is exempt.",sec:"s. 2 (2)(h), 24 (2)"},
 {q:"Ahmed sells only LIFE insurance, for commission.",ok:true,lab:"No, not under this Act. Life insurance is outside the RIB Act; a life agent is licensed under the Insurance Act instead.",why:"In this Act, insurance does not include life insurance. A broker may also be licensed as a life insurance agent under the Insurance Act.",sec:"s. 1; Reg. 991, s. 15 (2)"},
 {q:"Rosa isn't registered, but she puts \"R.I.B. (Ont.)\" after her name on her business card.",ok:false,why:"Only someone with a certificate as a registered insurance broker may use that title, or anything like it.",sec:"s. 3 (2)"},
 {q:"Leo has no certificate, but his website says \"Leo Insurance Broker\".",ok:false,why:"No one may hold out as an insurance broker without a certificate under this Act.",sec:"s. 3 (1)"}
];
const BODIES=[
 {id:"M",n:"Manager",c:"var(--accent)",p:[["Issues or renews certificates for qualified applicants who passed the exams","s. 13 (1)"],["Sends every refusal the Manager proposes to the Q and R Committee","s. 13 (1)"],["Keeps the registers","s. 13 (5)"],["Receives written resignations; the registration is cancelled","s. 5 (2)"],["Can cancel for an unpaid fee after 1 month's written notice","s. 5 (3)"],["Receives written complaints","s. 16 (1)(a)"],["Inquires into a possible incapacity and reports to the Council","s. 20 (1)"],["Appoints investigators on reasonable and probable grounds","s. 25 (1)"],["Receives applications to restore a certificate, and sends them to the right committee","s. 22"]]},
 {id:"C",n:"Council",c:"var(--c-hab)",p:[["Governs RIBO as its board of directors","s. 6 (1)"],["Elects a President and Vice-Presidents every year; appoints the Manager","s. 8"],["Passes by-laws","s. 11"],["Sets up the committees","s. 12 (1)"],["Can direct the Discipline Committee to hear an allegation","s. 17 (7)"],["Appoints a board of inquiry; sends incapacity to the Q and R Committee, and may suspend meanwhile","s. 20 (1), (3)"]]},
 {id:"Q",n:"Q & R Committee",c:"var(--c-com)",p:[["Decides who is eligible; can require extra exams or training","s. 13 (2)"],["Directs the Manager to issue or refuse","s. 13 (3)"],["Can limit a member's certificate until set education is done","s. 13 (4)"],["Holds the hearing on a proposed refusal","s. 14"],["Holds incapacity hearings: revoke, suspend or attach conditions","s. 20 (6)"],["Hears restoring after incapacity","s. 22 (2)"]]},
 {id:"P",n:"Complaints Committee",c:"var(--c-com)",p:[["Considers and investigates complaints about members","s. 16 (1)"],["Refers to Discipline, doesn't refer, or takes other action","s. 16 (2)"]]},
 {id:"D",n:"Discipline Committee",c:"var(--c-com)",p:[["Hears allegations of misconduct or incompetence","s. 18 (1), (2)"],["Orders penalties: revoke, suspend, restrict, reprimand, fine, postpone, repay costs","s. 18 (5)"],["Can make RIBO repay the member's costs if the case was unwarranted","s. 18 (6)"],["Hears restoring after revocation or suspension for cause (not incapacity)","s. 22 (2)"]]},
 {id:"B",n:"Board of inquiry",c:"var(--c-auto)",p:[["Inquires into a possible incapacity","s. 20 (1)"],["Can require a physical or mental exam, and suspend if the member refuses","s. 20 (2)"],["Reports its findings to the Council","s. 20 (3)"]]},
 {id:"J",n:"Courts",c:"var(--c-auto)",p:[["Divisional Court: appeals from the Discipline or Q and R Committee","s. 21"],["Superior Court judge: orders to comply with the Act","s. 23"],["Superior Court judge: stop orders on property, and trustees","s. 24"],["Justice of the peace: search warrants","s. 25 (5)"]]},
 {id:"L",n:"Lt. Governor in Council",c:"var(--muted)",p:[["Appoints the 3 non-members on the Council","s. 6 (2)(b)"],["Can change the Council's size by regulation","s. 6 (3)"],["Appoints the panel of lay persons","s. 12 (2)"],["Makes the regulations, including the maximum discipline fine","s. 35"]]}
];
const TASKS=[
 ["Issue a certificate to a qualified applicant who passed the exams","M","s. 13 (1)"],
 ["Hold the hearing after a refusal notice","Q","s. 14 (3), (7)"],
 ["Investigate a written complaint about a broker","P","s. 16 (1)"],
 ["Revoke a certificate for misconduct","D","s. 18 (5)"],
 ["Cancel a registration for an unpaid fee","M","s. 5 (3)"],
 ["Require a member to have a medical exam","B","s. 20 (2)"],
 ["Decide, after a hearing, that a member is incapacitated","Q","s. 20 (6)"],
 ["Hear an appeal from a Discipline Committee decision","J","s. 21 (1)"],
 ["Order that a member's property not be paid out","J","s. 24 (1)"],
 ["Appoint investigators on reasonable and probable grounds","M","s. 25 (1)"],
 ["Pass by-laws on fees and continuing education","C","s. 11 (1)"],
 ["Appoint the 3 non-members on the Council","L","s. 6 (2)(b)"],
 ["Decide an application to restore a certificate revoked for misconduct","D","s. 22 (2)"],
 ["Limit a member's certificate until more courses are done","Q","s. 13 (4)"],
 ["Appoint a board of inquiry","C","s. 20 (1)"],
 ["Set the maximum fine for misconduct","L","s. 35 (l)"]
];

/* ---------- 5. practice ---------- */
const S=s=>` <span class="xsec">${s}</span>`;
const QUIZ=[
 {q:"An applicant is served a notice that the Q and R Committee proposes to refuse a certificate. How long does the applicant have to ask for a hearing?",
  o:["7 days","15 days","30 days","90 days"],a:1,yes:"Right: 15 days.",no:"Not yet. Try again, or look at the steps.",
  steps:["The Manager serves the notice with written reasons."+S("s. 14 (1)"),"The applicant mails or delivers a written request <b>within 15 days</b> after it is served."+S("s. 14 (3)"),"No request: the Committee may refuse."+S("s. 14 (4)")]},
 {q:"On conviction for an offence under the Act, what is the most a corporation can be fined?",
  o:["$25,000","$100,000","$200,000","$1,000,000"],a:2,yes:"Right: $200,000 for a corporation.",no:"Not yet. Try again, or look at the steps.",
  steps:["Anyone else: a fine of up to <b>$100,000</b>, or up to <b>6 months</b> in jail, or both."+S("s. 34 (1)"),"A corporation: a maximum of <b>$200,000</b>, in place of the $100,000."+S("s. 34 (2)")]},
 {q:"How long after the matter arose can a prosecution under the Act still be started?",
  o:["1 year","2 years","5 years","There is no limit"],a:2,yes:"Right: no more than 5 years after.",no:"Not yet. Try again, or look at the steps.",
  steps:["No proceeding may start <b>more than 5 years</b> after the subject matter arose."+S("s. 34 (3)")]},
 {q:"Before a Complaints Committee refers a matter to the Discipline Committee, how long must the member get to answer in writing?",
  o:["No time is required","At least 2 weeks","At least 15 days","At least 30 days"],a:1,yes:"Right: at least two weeks.",no:"Not yet. Try again, or look at the steps.",
  steps:["A <b>written complaint</b> must be filed with the Manager."+S("s. 16 (1)(a)"),"The member is told and gets <b>at least two weeks</b> to answer in writing."+S("s. 16 (1)(a)"),"And the Committee examines the records, or makes every reasonable effort to."+S("s. 16 (1)(b)")]},
 {q:"The Discipline Committee suspends a broker's certificate. The broker appeals. When does the suspension take effect?",
  o:["Only after the appeal is decided","At once, unless the court orders otherwise","15 days later","30 days later"],a:1,yes:"Right: at once, even during the appeal.",no:"Not yet. Try again, or look at the steps.",
  steps:["A revocation, suspension or restriction for misconduct or incompetence <b>takes effect immediately</b>."+S("s. 18 (7)"),"An appeal doesn't stop it, unless the court hearing the appeal orders otherwise."+S("s. 18 (7)"),"The appeal goes to the Divisional Court."+S("s. 21 (1)")]},
 {q:"A broker receives a client's premium for an insurer. What does the Act say about that money?",
  o:["It is the broker's money until paid over","It is trust money, and the broker can't pledge it","The broker may pledge it if the insurer agrees","It is trust money only once it is in the bank"],a:1,yes:"Right: deemed trust funds, and no pledging.",no:"Not yet. Try again, or look at the steps.",
  steps:["Money received or receivable for insurers from the public is <b>deemed to be trust funds</b>."+S("s. 32 (1)"),"A member can't assign, pledge, mortgage or charge it, received yet or not."+S("s. 32 (2)"),"Any such charge is void against the beneficial owner."+S("s. 32 (3)")]},
 {q:"A broker resigns while RIBO is investigating something she did as a member. What happens?",
  o:["The investigation must stop","RIBO keeps jurisdiction over that conduct","Only a court can go on with it","She must rejoin first"],a:1,yes:"Right: RIBO keeps jurisdiction.",no:"Not yet. Try again, or look at the steps.",
  steps:["An individual can resign in writing to the Manager; the registration is cancelled."+S("s. 5 (2)"),"But a former member stays under RIBO's <b>continuing jurisdiction</b> for investigations and discipline about conduct while a member."+S("s. 5.1 (1)")]},
 {q:"RIBO mails a notice to a member's registered address. When is it deemed served?",
  o:["The day it is mailed","On the 5th day after mailing","On the 7th day after mailing","When the member signs for it"],a:1,yes:"Right: the 5th day after mailing.",no:"Not yet. Try again, or look at the steps.",
  steps:["A mailed notice is deemed served <b>on the fifth day after mailing</b>."+S("s. 29 (1)"),"Unless the person shows that, in good faith, they didn't get it for a reason beyond their control (absence, accident, illness)."+S("s. 29 (1)")]}
];

/* ---------- the page ---------- */
const CSS=`
.lw-rib-sec{display:flex;flex-direction:column;gap:10px;scroll-margin-top:calc(var(--navh,110px) + 10px)}
.lw-rib-h{margin:6px 0 0;font:800 20px var(--display);color:var(--ink)}
.lw-rib-sec > .xhint{margin:0}
.lw-rib-map .omsvg{aspect-ratio:1000/${MAPH}}
.lw-rib-map .xtool{border-top:0;padding-top:0}
.lw-rib-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.lw-rib-bar .btn{min-height:44px}
.lw-rib-g{margin:4px 0 0;font:700 15px var(--body);color:var(--muted)}
.lw-rib-strip{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.lw-rib-chip{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--c-com);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:2px;min-width:0}
.lw-rib-chip.g1{border-left-color:var(--c-auto)} .lw-rib-chip.g2{border-left-color:var(--c-hab)} .lw-rib-chip.g3{border-left-color:var(--accent)}
.lw-rib-n{font:800 24px var(--display);color:var(--ink);line-height:1.15;overflow-wrap:anywhere}
button.lw-rib-n{background:var(--accent-soft);color:var(--accent);border:1px dashed var(--accent);border-radius:8px;min-height:44px;cursor:pointer;text-align:left;padding:4px 10px}
.lw-rib-chip span{font-size:14px;line-height:1.3}
.lw-rib-chip .xsec{font:600 12px var(--mono);color:var(--muted)}
.lw-rib-tool{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px}
.lw-rib-tool p{margin:0}
.lw-rib-count{font:600 13px var(--mono);color:var(--muted)}
.lw-rib-q{font:700 18px var(--display);line-height:1.35}
.lw-rib-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lw-rib-two .btn{min-height:48px}
.lw-rib-two .btn[aria-disabled="true"]{cursor:default} .lw-rib-two .btn[aria-disabled="true"]:not(.right):not(.wrong){opacity:.5}
.lw-rib-two .btn.right{background:var(--ok-soft);color:var(--ok);border-color:var(--ok)} .lw-rib-two .btn.wrong{background:var(--bad-soft);color:var(--bad);border-color:var(--bad)}
.lw-rib-fb{border-radius:10px;padding:10px 12px;font-size:16px}
.lw-rib-fb:empty{display:none} .lw-rib-fb.ok{background:var(--ok-soft)} .lw-rib-fb.no{background:var(--bad-soft)}
.lw-rib-fb b{display:block;margin-bottom:2px}
.lw-rib-fb .xsec{font:600 13px var(--mono);color:var(--muted);white-space:nowrap}
.lw-rib-nav{display:flex;gap:8px;flex-wrap:wrap;align-items:center} .lw-rib-nav .btn{min-height:44px} .lw-rib-score{margin-left:auto;color:var(--muted);font-size:15px}
.lw-rib-btn[aria-disabled="true"]{opacity:.45;cursor:default}
.lw-rib-tool [hidden]{display:none!important}
.lw-rib-mode{display:flex;gap:6px;flex-wrap:wrap}
.lw-rib-mode button{min-height:44px;padding:6px 16px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:600 15px var(--body);cursor:pointer}
.lw-rib-mode button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--card)}
.lw-rib-bodies{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.lw-rib-body{min-height:48px;text-align:left;padding:8px 12px;border:1px solid var(--line);border-left:6px solid var(--bc);border-radius:10px;background:var(--paper);color:var(--ink);font:700 15px var(--body);cursor:pointer}
.lw-rib-body[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--bc);outline:2px solid var(--bc);outline-offset:-1px}
.lw-rib-body.right{background:var(--ok-soft);border-color:var(--ok)} .lw-rib-body.wrong{background:var(--bad-soft);border-color:var(--bad)}
.lw-rib-panel h4{margin:0 0 6px;font:700 17px var(--display)}
.lw-rib-panel ul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.lw-rib-panel .xsec,.lw-rib-task .xsec{font:600 13px var(--mono);color:var(--muted);white-space:nowrap}
.lw-rib-task{font:700 18px var(--display);line-height:1.35;background:var(--accent-soft);border-radius:10px;padding:12px}
.lw-rib-quiz{display:flex;flex-direction:column;gap:10px}
.lw-rib-quiz .xbox{gap:6px}
.lw-rib-quiz .xquiz{border-top:0;padding-top:0}
.lw-rib-sec .btn:focus-visible,.lw-rib-sec button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
@media (prefers-reduced-motion:no-preference){.lw-rib-fb:not(:empty){animation:lw-rib-in .25s ease}}
@keyframes lw-rib-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
`;
function css(){if(document.getElementById("lw-rib-css"))return;const s=document.createElement("style");s.id="lw-rib-css";s.textContent=CSS;document.head.appendChild(s)}

function section(host,id,title,hint){const s=document.createElement("section");s.className="lw-rib-sec";s.id=id;
 s.innerHTML=`<h3 class="lw-rib-h">${esc(title)}</h3>`+(hint?`<p class="xhint">${esc(hint)}</p>`:"");host.appendChild(s);return s}

function mapPart(s){
 const box=document.createElement("div");box.className="lw-rib-map";s.appendChild(box);
 XPL.TOOLS.oapmap(box,{parts:MAP});
 // the map tool was first written for OAP 1: give it this Act's own title and words
 const t=box.querySelector(".omtitle");if(t)t.textContent="The RIB Act on one page";
 const svg=box.querySelector(".omsvg");if(svg)svg.setAttribute("aria-label","Map of the Registered Insurance Brokers Act. Choose a part to zoom in.");
 const all=box.querySelector('[data-m="all"]');if(all)all.textContent="Whole Act";
}

function numsPart(s){
 const bar=document.createElement("div");bar.className="lw-rib-bar";
 bar.innerHTML='<button type="button" class="btn ghost" aria-pressed="false">Hide the numbers: test me</button>';s.appendChild(bar);
 const wrap=document.createElement("div");s.appendChild(wrap);const tog=bar.querySelector("button");let hide=false;
 function draw(){wrap.innerHTML=NUMS.map((g,gi)=>`<p class="lw-rib-g">${esc(g.g)}</p><div class="lw-rib-strip">${g.c.map(([n,l,sec])=>
   `<div class="lw-rib-chip g${gi}">${hide?`<button type="button" class="lw-rib-n" data-n="${esc(n)}" aria-label="Show the number: ${esc(l)}">?</button>`:`<b class="lw-rib-n">${esc(n)}</b>`}<span>${esc(l)}</span><span class="xsec">${esc(sec)}</span></div>`).join("")}</div>`).join("")}
 tog.onclick=()=>{hide=!hide;tog.setAttribute("aria-pressed",String(hide));tog.textContent=hide?"Show all the numbers":"Hide the numbers: test me";draw()};
 wrap.addEventListener("click",e=>{const b=e.target.closest("button.lw-rib-n");if(!b)return;const n=document.createElement("b");n.className="lw-rib-n";n.textContent=b.dataset.n;n.tabIndex=-1;b.replaceWith(n);n.focus()});
 draw()}

function casesPart(s){
 const d=document.createElement("div");d.className="lw-rib-tool";
 d.innerHTML=`<p class="lw-rib-count" aria-live="polite"></p><p class="lw-rib-q"></p><p class="xhint"><b>To do this, must they register as an insurance broker with RIBO?</b></p>
<div class="lw-rib-two"><button type="button" class="btn ghost" data-v="0">Yes, must register</button><button type="button" class="btn ghost" data-v="1">No, no need</button></div>
<div class="lw-rib-fb" role="status"></div>
<div class="lw-rib-nav"><button type="button" class="btn ghost lw-rib-btn" data-go="-1">Back</button><button type="button" class="btn lw-rib-btn" data-go="1">Next</button><span class="lw-rib-score"></span></div>`;
 s.appendChild(d);const q=x=>d.querySelector(x),ans=new Array(CASES.length).fill(null);let k=0;
 function draw(){const c=CASES[k],a=ans[k];q(".lw-rib-count").textContent=`Situation ${k+1} of ${CASES.length}`;q(".lw-rib-q").textContent=c.q;
  d.querySelectorAll("[data-v]").forEach(b=>{const v=b.dataset.v==="1";b.classList.remove("right","wrong");b.setAttribute("aria-disabled",String(a!==null));
   if(a!==null){if(v===c.ok)b.classList.add("right");else if(v===a)b.classList.add("wrong")}});
  const fb=q(".lw-rib-fb");if(a===null){fb.className="lw-rib-fb";fb.innerHTML=""}
  else{const ok=a===c.ok;fb.className="lw-rib-fb "+(ok?"ok":"no");fb.innerHTML=`<b>${ok?"Right.":"Not quite."} ${c.lab||(c.ok?"No, no need to register.":"Yes, they must register first.")}</b>${esc(c.why)} <span class="xsec">${esc(c.sec)}</span>`}
  q('[data-go="-1"]').setAttribute("aria-disabled",String(k===0));const nx=q('[data-go="1"]');nx.textContent=k===CASES.length-1?"Start again":"Next";
  const done=ans.filter(v=>v!==null).length,right=ans.filter((v,i)=>v!==null&&v===CASES[i].ok).length;q(".lw-rib-score").textContent=done?`Right: ${right} of ${done}`:""}
 d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.getAttribute("aria-disabled")==="true")return;
  if(b.dataset.v!=null){ans[k]=b.dataset.v==="1";draw();return}
  if(b.dataset.go){const g=+b.dataset.go;if(g>0&&k===CASES.length-1){ans.fill(null);k=0}else k=Math.max(0,Math.min(CASES.length-1,k+g));draw();q(".lw-rib-q").focus?.()}});
 q(".lw-rib-q").tabIndex=-1;draw()}

function whoPart(s){
 const d=document.createElement("div");d.className="lw-rib-tool";
 d.innerHTML=`<div class="lw-rib-mode" role="group" aria-label="Mode"><button type="button" data-mode="see" aria-pressed="true">Explore</button><button type="button" data-mode="test" aria-pressed="false">Test me</button></div>
<p class="lw-rib-task" hidden tabindex="-1"></p>
<div class="lw-rib-bodies">${BODIES.map(b=>`<button type="button" class="lw-rib-body" data-b="${b.id}" style="--bc:${b.c}" aria-pressed="false">${esc(b.n)}</button>`).join("")}</div>
<div class="lw-rib-panel" aria-live="polite"></div>
<div class="lw-rib-nav" hidden><button type="button" class="btn lw-rib-next">Next task</button><span class="lw-rib-score"></span></div>`;
 s.appendChild(d);const q=x=>d.querySelector(x),panel=q(".lw-rib-panel"),task=q(".lw-rib-task"),nav=q(".lw-rib-nav"),byB=id=>BODIES.find(b=>b.id===id);
 let mode="see",order=[],k=0,answered=false,right=0,tried=0;
 const list=b=>`<h4>${esc(b.n)}</h4><ul>${b.p.map(([t,sec])=>`<li>${esc(t)} <span class="xsec">${esc(sec)}</span></li>`).join("")}</ul>`;
 function see(id){d.querySelectorAll(".lw-rib-body").forEach(x=>{x.classList.remove("right","wrong");x.setAttribute("aria-pressed",String(x.dataset.b===id))});
  panel.innerHTML=id?list(byB(id)):'<p class="xhint">Tap a body to see what the Act lets it do.</p>'}
 function shuffle(){order=TASKS.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}k=0}
 function ask(){const t=TASKS[order[k]];answered=false;task.innerHTML=`Who does this? ${esc(t[0])}`;panel.innerHTML="";
  d.querySelectorAll(".lw-rib-body").forEach(x=>{x.classList.remove("right","wrong");x.setAttribute("aria-pressed","false")});
  q(".lw-rib-score").textContent=tried?`Right: ${right} of ${tried}`:"";q(".lw-rib-next").textContent=k===order.length-1?"Start again":"Next task"}
 function setMode(m){mode=m;d.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===m)));
  task.hidden=nav.hidden=m!=="test";if(m==="test"){shuffle();right=tried=0;ask();task.focus()}else see(null)}
 d.addEventListener("click",e=>{const m=e.target.closest("[data-mode]");if(m){if(m.dataset.mode!==mode)setMode(m.dataset.mode);return}
  if(e.target.closest(".lw-rib-next")){if(k===order.length-1){shuffle();right=tried=0}else k++;ask();task.focus();return}
  const b=e.target.closest(".lw-rib-body");if(!b)return;
  if(mode==="see"){see(b.dataset.b);return}
  if(answered)return;answered=true;tried++;const t=TASKS[order[k]],ok=b.dataset.b===t[1];if(ok)right++;
  b.classList.add(ok?"right":"wrong");b.setAttribute("aria-pressed","true");d.querySelector(`.lw-rib-body[data-b="${t[1]}"]`).classList.add("right");
  panel.innerHTML=`<div class="lw-rib-fb ${ok?"ok":"no"}"><b>${ok?"Right":"Not quite"}: ${esc(byB(t[1]).n)}.</b>${esc(t[0])} <span class="xsec">${esc(t[2])}</span></div>`;
  q(".lw-rib-score").textContent=`Right: ${right} of ${tried}`});
 see(null)}

function explainer(s,x){const h=document.createElement("div");s.appendChild(h);XPL.mount(h,x)}

function quizPart(s){const w=document.createElement("div");w.className="lw-rib-quiz";s.appendChild(w);
 QUIZ.forEach((z,i)=>{const h=document.createElement("div");h.className="xpl";const b=document.createElement("div");b.className="xbox";b.setAttribute("role","group");b.setAttribute("aria-label","Question "+(i+1));h.appendChild(b);w.appendChild(h);
  XPL.quiz(b,z);const t=b.querySelector(".xquiz h4");if(t)t.textContent="Question "+(i+1)})}

LAWS.add({id:"rib",n:"3",title:"Registered Insurance Brokers Act",sub:"R.S.O. 1990, c. R.19",
 about:"The law behind RIBO: who must be registered, the Council and its committees, refusals and hearings, complaints and discipline, trust funds and fines.",
 source:src("sections 1 to 36"),
 search:[
  {t:"Who must be registered as an insurance broker (RIB Act s. 2)",a:"The rule, its exceptions (a) to (j), and a yes / no checker.",at:"#lw-rib-reg"},
  {t:"RIB Act key numbers: 15 days, 2 weeks, $100,000, $200,000, 5 years",a:"Every number in the Act with its section.",at:"#lw-rib-nums"},
  {t:"Refused registration: 15 days to ask for a hearing (RIB Act s. 14)",a:"Step by step, from the Manager to the Divisional Court.",at:"#lw-rib-x-refuse"},
  {t:"Complaints Committee and Discipline Committee (RIB Act s. 15 to 18)",a:"From a written complaint to penalties and appeal.",at:"#lw-rib-x-complaint"},
  {t:"RIBO Council: 9 elected and 4 public members today; 8 and 3 in the Act (RIB Act s. 6)",a:"Who sits on the Council and the committees, and the quorums.",at:"#lw-rib-x-seats"},
  {t:"Who decides what at RIBO: Manager, Council, committees, courts",a:"Explore or test yourself.",at:"#lw-rib-who"},
  {t:"Incapacitated member and board of inquiry (RIB Act s. 20)",a:"Board of inquiry, medical exam, hearing.",at:"#lw-rib-x-incap"},
  {t:"Trust funds and offences under the RIB Act (s. 32 to 34)",a:"Deemed trust funds; fines of $100,000 and $200,000; 5-year limit.",at:"#lw-rib-map"}],
 data:{MAP,MAPH,NUMS,X:[SEATS,COMPLAINT,REFUSE,INCAP],CASES,BODIES,TASKS,QUIZ},
 render(host){
  css();
  mapPart(section(host,"lw-rib-map","The whole Act on one map","14 parts, in the Act's order. Tap a part to zoom in; the list under the map gives each rule with its section."));
  numsPart(section(host,"lw-rib-nums","Remember: every number","Each with its section. Tap \"Hide the numbers\" to test yourself."));
  casesPart(section(host,"lw-rib-reg","Who must register?","Section 2 (1): no one may act as an insurance broker unless registered with RIBO. Section 2 (2) lists who is exempt (doesn't need to register). Read each person's story and decide."));
  whoPart(section(host,"lw-rib-who","Who decides what?","Explore what each body can do, or test yourself."));
  explainer(section(host,"lw-rib-x-seats","Step by step: who sits where"),SEATS);
  explainer(section(host,"lw-rib-x-complaint","Step by step: complaint to discipline"),COMPLAINT);
  explainer(section(host,"lw-rib-x-refuse","Step by step: refusal to hearing"),REFUSE);
  explainer(section(host,"lw-rib-x-incap","Step by step: incapacity"),INCAP);
  quizPart(section(host,"lw-rib-quiz","Practice","Eight questions. Answers here are not saved."));
 }});
})();
