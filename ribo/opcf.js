/* OPCF reference: every endorsement in the exam scope as a card (number, FSRA title, plain name, what it does,
   when you'd sell it, a small picture). Shown in the side panel (side.js), in answer explanations and on flashcards.
   An OPCF (Ontario Policy Change Form) is an endorsement: a change form added to the OAP 1 auto policy.
   Titles: FSRA "Forms - Auto Insurance" table, read Dec 16, 2026. OPCF 19 and OPCF 39 are not in that table.
   Task 404: 2, 16, 17, 27B, 28, 28A, 38 and 48 compared with the full text of FSRA's own forms (Dec 22, 2026); "src" names where the wording comes from. */
(function(){
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
// [number, FSRA title (null if not in FSRA's current table), plain name, what it does, when you'd sell it, group, picture, src (optional: where the wording comes from)]
const D=[
 ["2","Providing Coverage When Named Persons Drive Other Automobiles or Rent or Lease Other Automobiles","Cover a named person in other cars",
  "Gives the people it names Liability, Accident Benefits, Uninsured Automobile and DCPD coverage when they drive other cars. If they rent or lease a car for 30 days or less, it covers their liability for the driver's negligence. It doesn't apply to a car that the client, the named person or someone living with either of them owns or often uses. Limits on the car's weight and use apply too.","A policy names specific people (for example, a business wants its owner or key staff covered) when they drive, rent or lease other cars.","who","wheel","FSRA form OPCF 2 (Sept 2010)"],
 ["5","Permission to Rent or Lease Automobiles and Extending Coverage to the Specified Lessee(s)","Permission to rent or lease the car out",
  "Gives permission to rent or lease the insured car to someone else, and extends coverage to the lessee it names. Without it, renting the car out is excluded.","The owner rents or leases the car to another person.","use","key"],
 ["16","Suspension of Coverage","Pause coverage (car stored)",
  "Suspends coverage while the car is off the road and not driven: Liability, Accident Benefits, Uninsured Automobile, DCPD, Collision and the collision part of All Perils. OPCF 17 brings them back. Comprehensive isn't on the form's list, so a client who has it stays covered for things like theft or fire. No refund if the coverage is suspended for less than 45 days in a row.","A client stores a car for months, like a convertible over the winter.","use","pause","FSRA form OPCF 16 (April 1995)"],
 ["17","Reinstatement of Coverage","Turn coverage back on",
  "Reinstates the coverage that OPCF 16 suspended, so the car can be driven again. It doesn't reach back: a claim from the time the coverage was suspended still isn't paid.","The stored car goes back on the road.","use","play","FSRA form OPCF 17 (April 1995)"],
 ["19",null,"Old form: limit payment to a stated value",
  "Not in FSRA's current OPCF table (checked Dec 2026). It limited the amount paid for loss or damage to a stated amount, often for older or unusual vehicles.","Not a current form. To set a car's value ahead of time, use OPCF 19A, agreed value.","value","tag"],
 ["19A","Agreed Value of Automobiles","Agreed value",
  "The insurer and the client agree on the car's value ahead of time, usually from an appraisal.","A classic, antique or customised car with a value that depreciation tables don't reflect.","value","tagok"],
 ["20","Coverage for Transportation Replacement","Rental car after a loss",
  "Pays for a rental or other transport while the car can't be used after a covered loss, up to the form's limits. Cost above the limits is the client's.","Any client who relies on the car every day.","use","rental"],
 ["23A","Lienholder Protection","Protect the lender",
  "Names the lender that financed the car and protects the lender's interest in payments for damage to the car.","The car is financed with a loan.","prot","bank"],
 ["27","Liability for Damage to Non-Owned Automobile(s) and Other Coverages When Insured Persons Drive, Rent or Lease Other Automobiles","Damage to cars you rent or borrow",
  "Pays for damage to a car you rent or borrow (a car you don't own), because you are responsible to its owner for that damage. Your own policy doesn't cover damage to that car without it.","A client often rents cars on trips, or borrows a friend's car.","use","rental2"],
 ["27B","Business Operations - Liability for Damage to Non-Owned Automobile(s) in Your Care, Custody or Control","Business version of 27",
  "Covers a business's legal responsibility for damage to a car it doesn't own while the car is in its care, custody or control. It applies only to the business and the type of car the form names, and only to the perils bought, such as Collision. The form also says whether it includes responsibility the business accepted in a written agreement.","A business has other people's cars in its care, custody or control, such as cars it tows.","use","brief","FSRA form OPCF 27B (Oct 2003)"],
 ["28","Reducing Coverage for Named Persons","Less coverage for a named driver",
  "Lowers the Liability and Loss or Damage coverage while the person it names drives the car. The form lists the limits and deductibles that apply then, and can take away Collision or All Perils.","A household member is a high risk, and the client agrees to reduced coverage when that person drives.","who","person-","FSRA form OPCF 28 (Oct 2003)"],
 ["28A","Excluded Driver","Exclude a named driver",
  "Excludes the named driver. If that person drives the car anyway, the policy gives no coverage, not even for passengers, except the Accident Benefits the law requires (OAP 1, 1.8.2). It's the same in a temporary substitute or newly acquired car. The client and the excluded driver both sign the form. Explain this clearly and document it.","A high-risk household member must not drive the car, for example to make the policy affordable.","who","personx","FSRA form OPCF 28A (June 2005); OAP 1, 1.3 and 1.8.2"],
 ["38","Agreed Limit for Automobile Electronic Accessories and Equipment","A higher limit for added electronics",
  "Sets an agreed limit for each electronic item it lists that was added to the car, such as a stereo. The insurer pays that limit or the item's actual cash value, whichever is less. Added items that aren't listed stay under OAP 1's cap: $1,500 in total (7.7). Factory-installed equipment (part of the car's price when new) isn't under that cap. It pays only if the client's Loss or Damage coverage covers what happened.","A client has added electronics worth more than $1,500, such as a sound system.","value","radio","FSRA form OPCF 38 (Jan 2001); OAP 1, 7.7"],
 ["39",null,"Old form: accident waiver",
  "Not in FSRA's current OPCF table (checked Dec 2026). It was the accident waiver form: under the insurer's rules, the client's first at-fault accident didn't raise their premium.","Not a current form. Any accident waiver depends on the insurer's own rules.","prot","star"],
 ["40","Fire Deductible","Fire deductible",
  "Applies a deductible to fire losses, which may lower the premium.","A client who wants a lower premium and accepts paying the first part of a fire loss.","value","fire"],
 ["43","Removing Depreciation Deduction","No depreciation (new car)",
  "For a new or nearly new car, a loss is paid without taking off depreciation (value lost with age), for a set time. OPCF 43A does the same for a leased car.","A client buys a new car, or one that's nearly new. Who can get it depends on the car's age and the time since purchase: a 6-year-old used car usually doesn't qualify.","value","sparkle"],
 ["44R","Family Protection Coverage","Family protection",
  "For injury or death when the at-fault driver has too little insurance, none, or is never found. It adds to what that driver's policy or Section 5 pays, up to your own 44R limit. It doesn't pay for car damage.","Almost every client: it protects the family against drivers with low limits or no insurance.","prot","shield"],
 ["47R","Optional accident benefits coverage & priority of payment","Optional accident benefits",
  "Adds optional accident benefits on top of the standard ones and deals with which insurer pays first (priority of payment). It's part of the July 1, 2026 changes.","A client who wants more than the standard accident benefits, such as higher limits or extra benefits.","prot","plus"],
 ["48","Added Coverage to Offset Tort Deductibles","Pays back part of the pain-and-suffering deductible",
  "Pays the client back up to $10,000 per accident of what the law takes off their money for pain and suffering. It also covers their spouse and dependent relatives, but not a friend riding along. When someone hurt by an at-fault driver sues, Ontario law takes a set amount off that money: the tort deductible. Nothing is taken off a large award (over an amount set each year) or when the person died. For a family member's own claim, the most this form pays is $5,000.","A client who doesn't want to lose that amount after an injury. If a client asks for it, the insurer must offer it (Reg. 664, s. 5.1).","prot","offset","FSRA form OPCF 48 (Sept 2010); Insurance Act, s. 267.5 (7) to (8.4)"],
 ["49","Agreement Not to Recover for Loss or Damage from an Automobile Collision (for Ontario Automobile Policy OAP 1)","Agreement Not to Recover: no DCPD",
  "Removes DCPD (Direct Compensation, Property Damage). The client then gets no payment for their own car damage under Section 6, even when not at fault.","A client who would rather save the premium than be paid for collision damage to their own car, often on an older car.","prot","nodcpd"]
];
const GROUPS={who:"Who drives",value:"Value of the car",use:"How it's used",prot:"Protection"};
const BY={};D.forEach(r=>{BY[r[0]]={n:r[0],fsra:r[1],name:r[2],does:r[3],sell:r[4],g:r[5],pic:r[6],src:r[7]}});

/* ---------- small pictures: a car with a symbol ---------- */
const CAR=`<g class="oc-car"><path d="M14 50 L20 36 Q23 30 30 30 L62 30 Q69 30 73 36 L82 50 Q90 51 90 58 L90 62 L8 62 L8 58 Q8 51 14 50Z"/><rect x="26" y="35" width="18" height="12" rx="2" class="oc-win"/><rect x="48" y="35" width="20" height="12" rx="2" class="oc-win"/><circle cx="26" cy="63" r="7" class="oc-tyre"/><circle cx="72" cy="63" r="7" class="oc-tyre"/></g>`;
const DOL=(x,y)=>`<path transform="translate(${x} ${y})" d="M4 -3.4Q3 -5.2 0 -5.2Q-4 -5.2 -4 -2.6Q-4 0 0 0Q4 0 4 2.6Q4 5.2 0 5.2Q-3 5.2 -4 3.4M0 -7.4V7.4" class="oc-g"/>`;
const SYM={
 radio:`<rect x="91" y="12" width="32" height="21" rx="4" class="oc-s"/><circle cx="101" cy="22.5" r="4.5" class="oc-s"/><path d="M112 19H118M112 26H118" class="oc-s"/>`,
 offset:`<path d="M96 9V35M90 29L96 35L102 29" class="oc-s"/>${DOL(114,22)}`,
 wheel:`<circle cx="104" cy="24" r="14" class="oc-s"/><circle cx="104" cy="24" r="4" class="oc-sf"/><path d="M104 10V20M92 30l9-4M116 30l-9-4" class="oc-s"/>`,
 key:`<circle cx="98" cy="22" r="7" class="oc-s"/><path d="M105 22H122M116 22V29M121 22V27" class="oc-s"/>`,
 pause:`<rect x="94" y="10" width="7" height="26" rx="2" class="oc-sf"/><rect x="107" y="10" width="7" height="26" rx="2" class="oc-sf"/>`,
 play:`<path d="M96 9L120 23L96 37Z" class="oc-sf"/>`,
 tag:`<path d="M92 12H112L122 22L112 32H92Z" class="oc-s"/>${DOL(105,22)}`,
 tagok:`<path d="M92 12H112L122 22L112 32H92Z" class="oc-s"/><path d="M96 22L101 27L110 17" class="oc-s"/>`,
 rental:`<rect x="92" y="10" width="30" height="22" rx="4" class="oc-s"/><path d="M104 26V16H108Q111 16 111 18.7Q111 21.4 108 21.4H104M107.5 21.4L111 26" class="oc-g"/><path d="M106 32V40" class="oc-s"/>`,
 rental2:`<path d="M94 14H120M114 8L120 14L114 20M120 30H94M100 24L94 30L100 36" class="oc-s"/>`,
 bank:`<path d="M92 18L107 8L122 18Z" class="oc-sf"/><path d="M96 20V32M103 20V32M111 20V32M118 20V32M92 34H122" class="oc-s"/>`,
 brief:`<rect x="92" y="14" width="30" height="20" rx="3" class="oc-s"/><path d="M101 14V9H113V14M92 22H122" class="oc-s"/>`,
 "person-":`<circle cx="102" cy="13" r="6" class="oc-s"/><path d="M92 36Q92 22 102 22Q112 22 112 36" class="oc-s"/><path d="M114 24H124" class="oc-s"/>`,
 personx:`<circle cx="104" cy="13" r="6" class="oc-s"/><path d="M94 36Q94 22 104 22Q114 22 114 36" class="oc-s"/><path d="M91 8L117 38M117 8L91 38" class="oc-x"/>`,
 star:`<path d="M107 6L111 17L123 17L113 24L117 36L107 28L97 36L101 24L91 17L103 17Z" class="oc-sf"/>`,
 fire:`<path d="M107 6Q117 18 115 27Q113 37 105 37Q96 36 97 27Q98 21 103 17Q103 24 107 25Q111 19 107 6Z" class="oc-sf"/>`,
 sparkle:`<path d="M106 6L109 19L122 22L109 25L106 38L103 25L90 22L103 19Z" class="oc-sf"/>`,
 shield:`<path d="M107 6L122 12V22Q122 33 107 39Q92 33 92 22V12Z" class="oc-s"/><path d="M100 22L105 28L115 16" class="oc-s"/>`,
 plus:`<rect x="92" y="8" width="30" height="30" rx="6" class="oc-s"/><path d="M107 14V32M98 23H116" class="oc-s"/>`,
 nodcpd:`<circle cx="107" cy="22" r="14" class="oc-s"/>${DOL(107,22)}<path d="M97 12L117 32" class="oc-x"/>`
};
const PIC={};D.forEach(r=>{PIC[r[0]]=r[6]});
const icon=n=>PIC[n]?`<svg class="ocpic ocicon" viewBox="6 4 120 68" aria-hidden="true">${CAR}${SYM[PIC[n]]}</svg>`:"";
/* task 425: every row of the four groups (lesson 3's card; #night, the side panel and the questions show copies of it) and of the course's
   table gets its form's picture, the one on the form's card, so a row and its card are easy to match */
function rows(root){root.querySelectorAll(".ogrid span>em").forEach(em=>{const sp=em.parentNode;if(!sp.querySelector(".ocicon"))sp.insertAdjacentHTML("afterbegin",icon(em.textContent.split("/")[0].trim()))});
  root.querySelectorAll("table.octbl tbody td:first-child").forEach(td=>{if(td.querySelector(".ocicon"))return;const n=td.textContent.trim();const ns=n.split("/").map(x=>x.trim());td.innerHTML=`<div class="ocno">${icon(ns[0])}<div>${ns.map(x=>`<em>${esc(x)}</em>`).join(" ")}</div></div>`})}
/* the phone picture of all the forms: made from the four groups by tools/opcf-picture.mjs; "made" is what it was made from (a check compares) */
const PHONE={file:"docs/opcf-forms-phone.png",made:"1bfqm55"};
const save=()=>`<a class="ocsave" href="${PHONE.file}" download="opcf-forms.png" data-noabbr>Save all the forms as a phone picture</a>`;
const plain=e=>{const c=e.cloneNode(true);c.querySelectorAll(".abx,em,svg").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()};
const groups=()=>[...document.querySelectorAll("#v-course .ogrid>div")].map(d=>({name:plain(d.querySelector(":scope>b")),rows:[...d.querySelectorAll(":scope>span")].map(s=>{const n=s.querySelector("em").textContent.trim();return {n,words:plain(s),icon:icon(n)}})}));
const sum=()=>{let h=5381;for(const c of JSON.stringify(groups()))h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
function pic(k,n){return `<svg class="ocpic" viewBox="0 0 130 74" role="img" aria-label="Picture for OPCF ${esc(n)}">${CAR}${SYM[k]||""}</svg>`}

const css=`
.occ{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:grid;grid-template-columns:1fr 96px;gap:4px 12px;align-items:start}
.occ .ocn{grid-column:1/-1;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.occ .ocn b{font:800 16px var(--mono);color:var(--c-auto);background:var(--paper);border:1px solid var(--line);border-radius:6px;padding:2px 7px;align-self:center} .occ .ocn span{font:700 17px var(--display)}
.occ .ocbody{display:flex;flex-direction:column;gap:6px;min-width:0}
.occ .ocdoes{font-size:16px;line-height:1.45;margin:0} .occ .ocsell{font-size:15px;margin:0} .occ .ocsell b{color:var(--muted);font-weight:700}
.occ .ocfsra{font-size:13px;color:var(--muted);margin:0}
.ocpic{width:96px;height:auto;display:block}
.ocpic .oc-car path{fill:color-mix(in srgb,var(--c-auto) 18%,var(--card));stroke:var(--ink);stroke-width:2;stroke-linejoin:round}
.ocpic .oc-win{fill:var(--paper);stroke:var(--ink);stroke-width:1.5} .ocpic .oc-tyre{fill:var(--ink)}
.ocpic .oc-g{fill:none;stroke:var(--c-auto);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ocpic .oc-s{fill:none;stroke:var(--c-auto);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.ocpic .oc-sf{fill:var(--c-auto);stroke:none} .ocpic .oc-x{stroke:var(--bad,#c0392b);stroke-width:3.5;stroke-linecap:round}
.ocmini{display:flex;gap:10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-top:8px}
.ocmini .ocpic{width:64px;flex:0 0 64px} .ocmini p{margin:0;font-size:15px;line-height:1.4} .ocmini b{font-family:var(--mono);color:var(--c-auto)}
.ocmini button{margin-left:auto;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);font:600 14px var(--body,inherit);cursor:pointer;flex:0 0 auto}
.ocjump{display:flex;flex-wrap:wrap;gap:6px} .ocjump button{min-height:40px;min-width:48px;padding:0 10px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:700 14px var(--mono);cursor:pointer}
.ogrid>div>span{position:relative;display:block;padding:8px 0 8px 94px;min-height:36px;line-height:1.4;text-wrap:pretty}
.ogrid .ocicon,.ogrid>div>span>em{position:absolute;top:50%;transform:translateY(-50%)} .ogrid .ocicon{left:0;width:44px}
.ogrid>div>span>em{left:47px;min-width:40px;margin:0;text-align:center;line-height:1.4}
@media (max-width:640px){.ogrid>div{padding:10px 8px} #v-course .ogrid{margin:0 -8px}}
.ocno{display:flex;align-items:center;gap:4px} .ocno>div{display:flex;flex-direction:column;gap:3px} .ocno .ocicon{width:44px;flex:none}
.ocno em{font:700 12.5px/1.4 var(--mono);min-width:40px;text-align:center;background:var(--paper);border:1px solid var(--line);border-radius:5px;padding:1px 5px;color:var(--c-auto)}
table.octbl td{vertical-align:middle} table.octbl th:first-child{width:104px}
@media (max-width:640px){.ocno{flex-direction:column;align-items:flex-start;gap:2px} table.octbl th:first-child{width:60px}}
.ocsave{display:inline-flex;align-items:center;min-height:44px;color:var(--accent);font:700 15px var(--body,inherit)}
.occompact{margin:4px 0 2px} .occompact .ogrid>div{font-size:14.5px}
.occompact .ogrid>div>span{min-height:44px;padding-top:12px;padding-bottom:12px}
.occompact .ogrid>div>.ocrow{cursor:pointer;border-radius:8px;outline:2px solid transparent;outline-offset:0}
.occompact .ocrow:hover{background:color-mix(in srgb,var(--c-auto) 10%,transparent)}
.occompact .ocrow:focus-visible{outline-color:var(--c-auto);background:color-mix(in srgb,var(--c-auto) 10%,transparent)}
.ocback{display:block;min-height:44px;margin:10px 0 6px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--accent);font:700 15px var(--body,inherit);cursor:pointer;scroll-margin-top:8px}
.ocgrp{font:700 15px var(--display);margin:6px 0 -4px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
@media (max-width:420px){.occ{grid-template-columns:1fr 72px}.occ .ocpic{width:72px}}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

function card(n){const o=BY[String(n).toUpperCase()];if(!o)return null;
  return `<div class="occ" id="oc-${esc(o.n)}" data-noabbr><div class="ocn"><b>OPCF ${esc(o.n)}</b><span>${esc(o.name)}</span></div>
<div class="ocbody"><p class="ocdoes">${esc(o.does)}</p><p class="ocsell"><b>When you'd sell it:</b> ${esc(o.sell)}</p>
<p class="ocfsra">${o.fsra?`FSRA form title: ${esc(o.fsra)}`:"Not in FSRA's current OPCF table (checked Dec 2026)."}${o.src?`<br>Source: ${esc(o.src)}.`:""}</p></div>${pic(o.pic,o.n)}</div>`}
function mini(n){const o=BY[String(n).toUpperCase()];if(!o)return null;
  return `<div class="ocmini" data-noabbr>${pic(o.pic,o.n)}<p><b>OPCF ${esc(o.n)}</b> ${esc(o.name)}: ${esc(o.does.split(". ")[0].replace(/\.$/,""))}.</p><button type="button" data-opcf="${esc(o.n)}">More</button></div>`}
/* task 410: the list opens with the course's compact "Endorsements in four groups" card (lesson 3, the one the OPCF term shows), so the forms
   read the same everywhere. A row with a card below is one target, number and words:
   a mouse over it, or a first tap, shows that card's title, what it does and when you'd sell it in the site's one hover box (.abtip, with
   side.js's rules for hiding it), under the row, or above it when there is no room; a click, a second tap or Enter opens the card below,
   with "← Back to the four groups" to the same place. */
function compact(){const f=typeof cloneFig==="function"&&cloneFig("Endorsements in four groups"),g=f&&f.querySelector(".ogrid");if(!g)return "";
  g.querySelectorAll("span").forEach(sp=>{const em=sp.querySelector(":scope > em");if(!em)return;const ns=em.textContent.split("/").map(x=>x.trim());if(!ns.every(n=>BY[n]))return;
    sp.querySelectorAll(".abx").forEach(x=>x.remove());sp.querySelectorAll("abbr").forEach(x=>x.replaceWith(x.textContent));sp.dataset.noabbr="";   // one target: no dotted word inside it opens something else
    sp.classList.add("ocrow");sp.tabIndex=0;sp.setAttribute("role","button");sp.dataset.ocrow=ns.join(",");sp.setAttribute("aria-label",`OPCF ${ns.join(" and ")}: open its card`)});
  return `<div class="occompact">${g.outerHTML}</div>`}
const tipEl=()=>document.querySelector(".abtip");
function preview(row){const t=tipEl();if(!t)return;
  t.innerHTML=`<div data-noabbr>${row.dataset.ocrow.split(",").map(n=>{const o=BY[n];return `<b>OPCF ${esc(o.n)}: ${esc(o.name)}</b><br>${esc(o.does.split(". ")[0].replace(/\.$/,""))}.<br><i>When you'd sell it:</i> ${esc(o.sell)}`}).join("<br><br>")}</div>`;   // not dotted: the box must keep the size it was placed at
  t.dataset.hov="1";t.dataset.ocrow=row.dataset.ocrow;t.hidden=false;const r=row.getBoundingClientRect(),h=t.offsetHeight,below=r.bottom+6+h<=innerHeight;
  const x=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,r.left)),y=below?r.bottom+6:Math.max(6,r.top-6-h);
  t.style.left=x+"px";t.style.top=(y+scrollY)+"px";const q=t.getBoundingClientRect();   // the page may be held still under an open panel: put it where it shows
  t.style.left=(x+x-q.left)+"px";t.style.top=(y+scrollY+y-q.top)+"px"}
const tipOff=()=>{const t=tipEl();if(t){t.hidden=true;delete t.dataset.hov;delete t.dataset.ocrow}};
/* a card opened from the four groups is its own step in the side panel's ← → (task 412): the list before it keeps its scroll spot.
   "← Back to the four groups" is that same step back when the four groups are the step before; opened another way (a pin), it opens them. */
function openCard(row){tipOff();const n=row.dataset.ocrow.split(",")[0];if(!document.getElementById("oc-"+n)||!window.SIDE)return;
  SIDE.open("opcf",{oc:n});const b=SIDE.el.querySelector(".ocback");if(b)b.focus({preventScroll:true})}
function toGroups(n){const h=SIDE.history(),k=h.findIndex(x=>x.cur),b=h[k-1];
  if(b&&b.t==="opcf"&&b.arg==="null")SIDE.back();else SIDE.open("opcf",null);
  const row=[...SIDE.el.querySelectorAll(".ocrow")].find(r=>r.dataset.ocrow.split(",").includes(n));if(row)row.focus({preventScroll:true});tipOff()}
function at(n){const c=document.getElementById("oc-"+n);if(!c)return;const b=document.createElement("button");b.type="button";b.className="ocback";b.textContent="← Back to the four groups";
  b.onclick=()=>toGroups(n);c.before(b);b.scrollIntoView({block:"start"})}
let touchy=false,shown=null;   // shown: the row whose preview a tap opened (side.js hides the box on every press, before this click runs)
document.addEventListener("pointerdown",e=>{touchy=e.pointerType!=="mouse";if(shown&&!(e.target.closest&&e.target.closest(".ocrow")===shown))shown=null},true);
document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const row=e.target.closest&&e.target.closest(".ocrow");if(row)preview(row)},true);
document.addEventListener("focusin",e=>{const row=e.target.closest&&e.target.closest(".ocrow");if(row&&e.target===row)preview(row)});
document.addEventListener("click",e=>{const row=e.target.closest(".ocrow");if(!row)return;
  if(touchy&&shown!==row){preview(row);shown=row;return}   // phone: the first tap shows the preview, the second opens the card
  shown=null;openCard(row)});
document.addEventListener("keydown",e=>{const row=e.target.closest&&e.target.closest(".ocrow");if(row&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openCard(row)}});
function list(){const top=compact();let h=`<p class="sidenote">An OPCF (Ontario Policy Change Form) is an endorsement: a change form added to the auto policy (OAP 1). It adds, removes or changes coverage. These are the ones the exam uses.</p>
${top?top+`<p class="sidenote">Point at a form, or tap it once, for a preview; click or tap again for its card below.</p>`+save():`<div class="ocjump" aria-label="Jump to an OPCF">${D.map(r=>`<button type="button" data-ocjump="${r[0]}">${r[0]}</button>`).join("")}</div>`}`;
  Object.entries(GROUPS).forEach(([g,t])=>{h+=`<h3 class="ocgrp">${esc(t)}</h3>`+D.filter(r=>r[5]===g).map(r=>card(r[0])).join("")});return h}
const nums=t=>[...new Set((String(t).match(/OPCF\s?\d{1,2}[A-Z]?(?:\s?(?:\/|and|or|to|,)\s?\d{1,2}[A-Z]?)*/g)||[]).flatMap(m=>m.replace(/^OPCF\s?/,"").match(/\d{1,2}[A-Z]?/g)||[]))].filter(n=>BY[n]);

rows(document);document.querySelectorAll("[data-ocsave]").forEach(p=>{p.innerHTML=save()});
document.addEventListener("click",e=>{const j=e.target.closest("[data-ocjump]");if(j){const c=document.getElementById("oc-"+j.dataset.ocjump);if(c){c.scrollIntoView({block:"start"});c.setAttribute("tabindex","-1");c.focus({preventScroll:true})}return}
  const b=e.target.closest("[data-opcf]");if(b&&window.SIDE){SIDE.term("OPCF "+b.dataset.opcf,"Ontario Policy Change Form",b)}});

/* direct-answer pictures for questions that need one (shown right under the explanation) */
const ok='<span class="wy">✓</span>',no='<span class="wn">✗</span>';
const WHY=[
 [/drives a friend's car occasionally/i,`<figure class="whyfig"><svg viewBox="0 0 300 96" role="img" aria-label="Your policy goes with you into a friend's car">
<rect x="6" y="20" width="92" height="52" rx="10" class="wbox"/><text x="52" y="42" class="wt">Your</text><text x="52" y="60" class="wt">policy</text>
<path d="M104 46H170" class="warr"/><path d="M162 38L172 46L162 54" class="warr"/>
<g transform="translate(176 14)">${CAR.replace('class="oc-car"','class="oc-car wcar"')}</g><text x="226" y="94" class="ws">friend's car</text></svg>
<figcaption><b>Yes, some coverage.</b> When you drive another car, your own policy goes with you for these, but only if a premium is shown for them on your Certificate (OAP 1, 2.2.3):
<ul><li>${ok} Liability</li><li>${ok} Accident Benefits</li><li>${ok} Uninsured Automobile</li><li>${no} Direct Compensation - Property Damage: not for a friend's insured car. That car is described in the friend's own policy, so the friend claims under their own DCPD (2.2.3, 6.2)</li><li>${no} Collision (or any Loss or Damage cover): not on the 2.2.3 list, so your policy doesn't pay for damage to the friend's car. OPCF 27 can add it</li></ul>
<b>Who pays for the friend's car?</b> The friend's own policy. After a crash in Ontario with another insured car, the friend claims under their own DC-PD for the part the driver didn't cause (6.1, 6.2).<br>
Only for occasional use: a car you or anyone in your home owns or regularly uses doesn't count (except for Accident Benefits).</figcaption></figure>`],
 [/OPCF 43 applies to a 6-year-old/i,`<figure class="whyfig"><svg viewBox="0 0 300 92" role="img" aria-label="OPCF 43 is for new or nearly new cars, not a 6-year-old car">
<path d="M14 60H286" class="wline"/><circle cx="20" cy="60" r="6" class="wdot"/><circle cx="84" cy="60" r="6" class="wdot"/><circle cx="262" cy="60" r="6" class="wdotn"/>
<rect x="10" y="66" width="86" height="8" rx="4" class="wok"/>
<text x="20" y="86" class="ws">new</text><text x="84" y="86" class="ws">nearly new</text><text x="262" y="86" class="ws">6 years old</text>
<text x="52" y="44" class="wt wtk">✓ OPCF 43</text><text x="262" y="44" class="wt wtn">✗ usually not</text></svg>
<figcaption><b>Usually no.</b> OPCF 43 (no depreciation) is for a new or nearly new car. Its eligibility depends on the car's age and the time since purchase, so a 6-year-old used car usually doesn't qualify. A loss on it is paid at actual cash value, minus depreciation.</figcaption></figure>`]
];
const whyCss=`.whyfig{margin:10px 0 0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.whyfig svg{width:100%;max-width:420px;height:auto;display:block}
.whyfig figcaption{font-size:15px;line-height:1.45;margin-top:6px} .whyfig ul{margin:6px 0;padding-left:4px;list-style:none} .whyfig li{margin:2px 0}
.whyfig .wy{color:var(--ok);font-weight:800;margin-right:6px} .whyfig .wn{color:var(--bad);font-weight:800;margin-right:6px}
.whyfig .wbox{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2} .whyfig .wt{font:700 14px var(--body,sans-serif);fill:var(--ink);text-anchor:middle}
.whyfig .ws{font:600 12px var(--body,sans-serif);fill:var(--muted);text-anchor:middle} .whyfig .warr{fill:none;stroke:var(--accent);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.whyfig .wcar path{fill:color-mix(in srgb,var(--accent) 22%,var(--card));stroke:var(--ink);stroke-width:2} .whyfig .oc-win{fill:var(--paper);stroke:var(--ink)} .whyfig .oc-tyre{fill:var(--ink)}
.whyfig .wline{stroke:var(--line);stroke-width:4;stroke-linecap:round} .whyfig .wdot{fill:var(--ok)} .whyfig .wdotn{fill:var(--bad)} .whyfig .wok{fill:color-mix(in srgb,var(--ok) 35%,transparent)}
.whyfig .wtk{fill:var(--ok)} .whyfig .wtn{fill:var(--bad)}`;
const st2=document.createElement("style");st2.textContent=whyCss;document.head.appendChild(st2);
function whyFor(q){const r=WHY.find(w=>w[0].test(q.q));return r?r[1]:""}

/* every practice answer that mentions an OPCF shows a mini card for each one, except where an auto form is only a wrong option under a home question (task 346) */
const NOMINI=new Set(["643kxl"]);
if(typeof showAnswer==="function"){const _sa=showAnswer;showAnswer=function(q){_sa.apply(this,arguments);try{
  const fb=document.querySelector("#quiz .fb");if(!fb||fb.querySelector(".ocminis"))return;if(typeof qid==="function"&&NOMINI.has(qid(q.q)))return;const ns=nums(q.q+" "+q.o.join(" ")+" "+q.e).slice(0,4),w=whyFor(q);if(!ns.length&&!w)return;
  const box=document.createElement("div");box.className="ocminis";box.innerHTML=w+ns.map(mini).join("");const ex=fb.querySelector(".explain");(ex||fb).after(box)}catch(e){}}}
/* task 410: one tap to the four-groups card: Today's "OPCFs in four groups" link, and the first search result for "OPCF" */
document.addEventListener("click",e=>{const a=e.target.closest("[data-opcf4]");if(a&&window.SIDE){e.preventDefault();SIDE.opcf(a)}});
if(typeof SEARCH!=="undefined")SEARCH.unshift({k:"OPCF",t:"OPCFs in four groups",a:"The course's endorsements on one card: who drives, value of the car, how it's used, protection",pin:/^(opcfs?|opcfs? in four groups|endorsements?|endorsements? opcfs?)$/,go:()=>window.SIDE&&SIDE.opcf(document.getElementById("q"))});
window.OPCFREF={icon,groups,sum,phone:PHONE,card,mini,list,at,nums,pic:(n)=>{const o=BY[n];return o?pic(o.pic,o.n):""},get:n=>BY[n],all:D.map(r=>r[0])};
})();
