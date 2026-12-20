/* task 403: E&O and fidelity limits as one picture that plays. Two separate policies side by side, not a pyramid.
   E&O at its minimum limits: each claim up to $3M (the cup), all claims together up to $6M (the tank, the aggregate).
   Two $3M claims empty the tank; a third claim gets nothing. Fidelity: at least $100,000 for any one occurrence, no total.
   Numbers only from By-Law No. 3 s. 4.3 (b), (c) and Reg. 991 s. 20 (1), (2) (laws/reg991.js). The by-law's line names
   no period for the aggregate, so none is shown. Words never change while something moves: a number is hidden before its
   block drains and the next one appears after the move ends. Shown on #night under the E&O line, and on the E&O card (concepts.js).
   Plays once when it comes into view; "Play again" replays it. Reduced motion: the end state, no movement. */
(function(){
const css=`.eop{margin:10px 0 4px;cursor:auto}
.eop .eotwo{display:flex;gap:6px;align-items:stretch} .eop .eotwo .spx{flex:1 1 0;min-width:0;flex-direction:column;padding:6px 8px;gap:2px}
.eop .eotwo .spx small{font:500 13.5px/1.3 var(--body,system-ui,sans-serif)} .eop .eone{align-self:center;font:800 18px/1 var(--body,system-ui,sans-serif);color:var(--muted)}
.eop .eoeo{background:#7a5bd0;color:#fff} .eop .eofi{background:var(--accent);color:var(--paper)}
.eop .eosub{margin:12px 0 2px;font:700 14.5px/1.3 var(--body,system-ui,sans-serif)}
.eop svg{width:100%;max-width:420px;height:auto;display:block;margin:2px 0 0}
.eop .eot{font:700 13.5px var(--body,system-ui,sans-serif);fill:var(--ink)} .eop .eom{font:500 13px var(--body,system-ui,sans-serif);fill:var(--muted)}
.eop .eow{font:800 14px var(--body,system-ui,sans-serif);fill:#fff;text-anchor:middle} .eop .eoc{text-anchor:middle}
.eop .eoln{fill:none;stroke:var(--ink);stroke-width:2} .eop .eodash{fill:none;stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4}
.eop .eoliq{fill:#7a5bd0;transform-box:fill-box} .eop .eob{transform-origin:50% 100%} .eop .eof{transform-origin:0 50%;transform:scaleX(0)}
.eop .eofcup{fill:var(--accent)}
.eop .eolater{opacity:0}
.eop.go .b1{animation:eodrain 1.2s ease-in-out .8s both} .eop.go .f1{animation:eofill 1.2s ease-in-out .8s both}
.eop.go .b2{animation:eodrain 1.2s ease-in-out 2.8s both} .eop.go .f2{animation:eofill 1.2s ease-in-out 2.8s both}
.eop.go .t1,.eop.go .l6{animation:eooff .01s .8s both} .eop.go .p1{animation:eoon .01s 2s both} .eop.go .l3{animation:eomid 4.8s linear both}
.eop.go .t2{animation:eooff .01s 2.8s both} .eop.go .p2,.eop.go .l0{animation:eoon .01s 4s both} .eop.go .n3{animation:eoon .01s 4.8s both}
.eop.go .c3{animation:eooff .01s 4.8s both}
@keyframes eodrain{from{transform:scaleY(1)}to{transform:scaleY(0)}} @keyframes eofill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes eomid{0%,41.6%{opacity:0}41.7%,58.3%{opacity:1}58.4%,100%{opacity:0}} @keyframes eooff{from{opacity:1}to{opacity:0}} @keyframes eoon{from{opacity:0}to{opacity:1}}
.eop.rm .eob{transform:scaleY(0)} .eop.rm .eof{transform:scaleX(1)} .eop.rm .t1,.eop.rm .t2,.eop.rm .l6,.eop.rm .c3{opacity:0} .eop.rm .p1,.eop.rm .p2,.eop.rm .l0,.eop.rm .n3{opacity:1}
.eop .eosrc{font-size:13.5px;color:var(--muted);margin:10px 0 0;line-height:1.4}
li.eoli{list-style:none;margin-left:-1.2em}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
// the claims: three rows; each cup holds up to $3M
const cup=(k,y)=>`<text class="eot" x="112" y="${y+23}">Claim ${k}</text>`+
  (k<3?`<rect class="eoliq eof f${k}" x="172" y="${y}" width="116" height="36" rx="6"/><text class="eow eolater p${k}" x="230" y="${y+23}">$3M paid</text>`
      :`<text class="eot eoc eolater n3" x="230" y="${y+23}">Nothing left</text>`)+
  `<rect class="${k<3?"eoln":"eoln c3"}" x="172" y="${y}" width="116" height="36" rx="6"/>`+(k<3?"":`<rect class="eodash" x="172" y="${y}" width="116" height="36" rx="6"/>`);
const svg=`<svg viewBox="0 0 300 196" role="img" aria-label="E&O at the minimum: each claim up to $3 million, all claims together up to $6 million. Two $3 million claims empty the $6 million; a third claim gets nothing.">
<text class="eot eoc" x="56" y="16">Aggregate</text><text class="eom eoc" x="56" y="32">all claims: $6M</text>
<rect class="eoliq eob b1" x="15" y="41" width="82" height="59"/><rect class="eoliq eob b2" x="15" y="100" width="82" height="59"/>
<line x1="14" y1="100" x2="98" y2="100" stroke="var(--card)" stroke-width="2"/>
<text class="eow t1" x="56" y="76">$3M</text><text class="eow t2" x="56" y="135">$3M</text>
<path class="eoln" d="M14 40V160H98V40"/>
<text class="eot eoc l6" x="56" y="182">Left: $6M</text><text class="eot eoc eolater l3" x="56" y="182">Left: $3M</text><text class="eot eoc eolater l0" x="56" y="182">Left: $0</text>
<text class="eom eoc" x="230" y="32">each claim: up to $3M</text>
${cup(1,44)}${cup(2,92)}${cup(3,140)}
</svg>`;
function html(){return `<div class="sp eop" data-noread data-noabbr data-nogloss data-eop>`+
  `<div class="sphd"><span class="spt">E&amp;O AND FIDELITY: TWO SEPARATE POLICIES, NOT A PYRAMID</span><button type="button" class="spb" data-eo="again">Play again</button></div>`+
  `<div class="eotwo"><div class="spx eoeo">E&amp;O<small>the broker's own mistake costs a client</small></div><span class="eone" aria-hidden="true">≠</span>`+
  `<div class="spx eofi">Fidelity<small>dishonesty inside the firm</small></div></div>`+
  `<p class="eosub">E&amp;O at the minimum: a cup per claim, one tank for all claims</p>${svg}`+
  `<p class="eosub">Fidelity: at least $100,000 for any one occurrence (each loss)</p>`+
  `<svg viewBox="0 0 300 44" aria-hidden="true"><rect class="eofcup" x="2" y="4" width="116" height="36" rx="6"/><text class="eow" x="60" y="27" style="fill:var(--paper)">$100,000</text>`+
  `<text class="eot" x="128" y="27">a cup for each loss</text></svg>`+
  `<p class="eosrc">By-Law No. 3 s. 4.3 (c): E&amp;O $3M per claim, $6M aggregate. s. 4.3 (b): fidelity $100,000. Reg. 991 s. 20 (1): E&amp;O $3M per occurrence; s. 20 (2): fidelity $100,000 per occurrence, for dishonesty of employees, a proprietor, partners, directors, officers and shareholders.</p></div>`}
function play(el){if(RM()){el.classList.add("rm");return}el.classList.remove("go");void el.getBoundingClientRect();el.classList.add("go")}
// a picture plays the first time it comes into view
const io=window.IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!e.target.dataset.seen){e.target.dataset.seen="1";io.unobserve(e.target);play(e.target)}}),{threshold:.35}):null;
// on a card of several steps (concepts.js) it plays each time its own step comes up, so it never plays while still faded
function inSteps(el){const sps=el.closest(".sps"),sp=sps&&sps.closest(".sp");if(!sp||sp.querySelectorAll(".sps").length<2)return false;
  const chk=()=>{const on=sps.classList.contains("cur")&&!sp.classList.contains("all");if(on&&!el._on){el._on=1;play(el)}else if(!on)el._on=0};
  new MutationObserver(chk).observe(sps,{attributes:true,attributeFilter:["class"]});chk();return true}
function watch(root){(root.matches&&root.matches("[data-eop]")?[root]:[...root.querySelectorAll("[data-eop]")]).forEach(el=>{if(el._eo)return;el._eo=1;if(RM())el.classList.add("rm");else if(inSteps(el))return;else if(io)io.observe(el);else play(el)})}
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)watch(n)}))).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("click",e=>{const b=e.target.closest('[data-eo="again"]');if(b){e.stopPropagation();play(b.closest("[data-eop]"))}},true);
window.EOPIC={html,play};
})();
