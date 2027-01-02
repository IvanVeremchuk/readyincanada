/* Task 757: "Must know", the first tab of the side panel. Short cards that stay (co-insurance as four steps; named perils and all risks
   as two lists), then what the learner kept with ☆ (side.js: the pins). Each card has a short drill; a miss goes to "My mistakes" like any other.
   Sources: the co-insurance sum is our own example of the general insurance principle (not in RIBO's exam book). No card uses the numbers or the story
   of a mock exam question: a card must not give a mock's answer away (tools/regress.mjs checks it). The two kinds of cover, the three home forms and the exclusions are Lesson 4's, and the questions on wear and tear, sewer backup, earthquake and mice
   (checked there against a public Ontario home wording). */
(function(){
const css=`.mk .mkcard{gap:10px}.mk .mkcard>b{font-size:18px;line-height:1.25}.mk p{margin:0}.mk :is(p,li) b{font:inherit;font-weight:700}
.mkfacts{display:grid;grid-template-columns:repeat(4,auto);gap:2px 12px;justify-content:space-between;font-size:14px;color:var(--muted)}.mkfacts b{display:block;font:700 17px var(--mono);color:var(--ink)}
.mksum{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.mksum li{border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:8px;padding:7px 10px;background:var(--paper);font-size:15px;line-height:1.35}
.mksum code{display:block;font:700 18px/1.35 var(--mono);color:var(--ink);background:none;padding:0}
.mkten{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.mkten i{height:26px;border-radius:5px;border:2px dashed var(--line);box-sizing:border-box}.mkten i.f{background:var(--accent);border:0}
.mklab{font-size:14px;line-height:1.4;color:var(--muted)}
.mkrules{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.4}
.mktwo{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mklist{display:flex;flex-direction:column;gap:3px;border:2px solid var(--line);border-radius:10px;padding:9px 10px;background:var(--paper);font-size:15px;line-height:1.35;min-width:0}
.mklist.np{border-style:dashed}.mklist.ar{border-color:#14a39a}
.mklist b{font:800 16px var(--body,inherit)}.mklist em{font-style:normal;font-weight:600;margin-bottom:3px}.mklist .y::before{content:"✓ ";color:var(--ok);font-weight:800}.mklist .n::before{content:"✗ ";color:var(--muted);font-weight:800}
.mklist strong{margin-top:auto;padding-top:6px;border-top:1px solid var(--line)}
.mkforms{border-collapse:collapse;width:100%;font-size:14.5px}.mkforms th,.mkforms td{border:1px solid var(--line);padding:6px 7px;text-align:left;font-weight:400}.mkforms th{font-weight:700}.mkforms .a{background:var(--accent-soft)}
.mkgo{align-self:flex-start;min-height:44px}
.mkkept h3{margin:0 0 8px;font:700 16px var(--display)}
@media print{.mkbtn{display:none}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const COINS=`<div class="sidecard mkcard" data-mk="coins"><b>Co-insurance: four steps</b>
<div class="mkfacts"><span>Value<b>400</b></span><span>The percent<b>0.9</b></span><span>Did<b>288</b></span><span>Loss<b>100</b></span></div>
<p class="mklab">In thousands of dollars. 0.9 is a 90% clause.</p>
<ol class="mksum"><li>Should = value × the percent<code>400 × 0.9 = 360</code></li><li>Did ÷ should<code>288 ÷ 360 = 0.8</code></li><li>That × the loss<code>0.8 × 100 = 80</code></li><li>Compare with did: the smaller one is paid<code>80 &lt; 288, so 80</code></li></ol>
<div class="mkten" role="img" aria-label="Ten blocks, eight filled: the insurer pays 8 of 10 parts of the loss">${"<i class=\"f\"></i>".repeat(8)}<i></i><i></i></div>
<p class="mklab">0.8 = 8 of 10 blocks. The insurer pays $80,000; the client pays the other $20,000.</p>
<ul class="mkrules"><li><b>Should</b>: the insurance the clause asks for. <b>Did</b>: the insurance the client bought.</li>
<li><b>The trap</b>: 288 ÷ 400 = 0.72 gives $72,000. Wrong: it divides by the full value, not by the “should” amount.</li>
<li><b>Did is the same as should, or more</b>: no penalty. Take the whole loss to the last step.</li></ul>
<p class="mklab">Deductible left out. A general insurance principle, not in RIBO's exam book.</p>
<button type="button" class="btn mkgo" data-mkgo="coins"></button></div>`;
const PERILS=`<div class="sidecard mkcard" data-mk="perils"><b>Two kinds of cover: what is on the list?</b>
<div class="mktwo"><div class="mklist np"><b>Named perils</b><em>The list says what pays.</em><span class="y">fire</span><span class="y">wind</span><span class="y">theft</span><strong>Not on the list: not paid</strong></div>
<div class="mklist ar"><b>All risks</b><em>The list says what does not pay.</em><span class="n">wear and tear</span><span class="n">mice, insects</span><span class="n">earthquake</span><span class="n">sewer backup</span><strong>Not on the list: paid</strong></div></div>
<p><b>Example</b>: a camera falls into a lake. Named perils: not paid, this is not on the list. All risks: paid, unless an exclusion fits.</p>
<table class="mkforms"><tr><th>Home form</th><th>House</th><th>Contents</th></tr><tr><th>Basic</th><td>named perils</td><td>named perils</td></tr><tr><th>Broad</th><td class="a">all risks</td><td>named perils</td></tr><tr><th>Compre&shy;hensive</th><td class="a">all risks</td><td class="a">all risks</td></tr></table>
<p class="mklab">Short lists from typical home policies. Some exclusions, such as sewer backup, can be bought back with an endorsement. A general insurance principle, not in RIBO's exam book.</p>
<button type="button" class="btn mkgo" data-mkgo="perils"></button></div>`;

/* the drills, by the first words of each question, in this order: too low with 80, 90 and 100%, then enough insurance, then the policy limit */
const DRILLS={coins:["Co-insurance",["A business carries $500,000 on its building","A shop building is worth $800,000","A warehouse worth $500,000 has a 100%","A commercial building worth $1,000,000 has a 90%","A home worth $500,000 has an 80%","A cottage worth $600,000 has an 80%"]],
 perils:["Would this be paid?",["A cottage is insured for named perils","A client's basic form homeowners policy lists only","A tenant's belongings are insured for named perils","A tenant's belongings are insured for all risks","A home and its contents are insured for all risks","Under an all risks commercial property policy, which loss","Heavy rain causes the municipal sewer"]]};
const drill=k=>DRILLS[k][1].map(t=>Q.find(q=>q.q.startsWith(t))).filter(Boolean);
function view(head,body,kept){head.textContent="Must know";body.innerHTML=`<div class="mk" style="display:flex;flex-direction:column;gap:12px">${COINS}${PERILS}<div class="mkkept"><h3>Kept with ☆</h3><p class="mklab">Tap ☆ on a picture or a card to keep it here.</p></div></div>`;
  body.querySelectorAll("[data-mkgo]").forEach(b=>{const k=b.dataset.mkgo;b.textContent=`Practise: ${drill(k).length} questions`;b.onclick=()=>{const qs=drill(k);SIDE.close();practiseSet(qs,DRILLS[k][0])}});
  body.querySelector(".mkkept").appendChild(kept)}
window.MUST={view,drill};

/* the button that opens it: the top right corner on every tab, in the tab bar (index.html has its place and look). On a phone the tab bar scrolls
   away while the calculator is docked: then the calculator's own head has it (calc.js). */
const b=document.createElement("button");b.type="button";b.className="mkbtn";b.textContent="Must know";b.setAttribute("aria-label","Must know: open the side panel");b.title="The side panel";
b.onclick=()=>SIDE.must(b);document.querySelector("nav.tabs").appendChild(b);
})();
