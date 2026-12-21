/* Task 419: "Policy forms: how wide is the coverage?" as a picture that plays, not a table of words.
   The facts are the old card's, nothing new: Basic = named perils on the building and the contents; Broad = all risks on the building,
   named perils on the contents; Comprehensive = all risks on both. Named perils = only the causes listed (fire, wind, theft...);
   all risks = everything except what's excluded. The one example is the old card's own: paint spilled on a rug, covered only
   under all risks contents.
   The picture is plain HTML in the page (index.html, the course and the Map), so a copy of it (the side panel, a question's picture)
   is the same picture: this file only plays it. Four steps: the two rules, then Basic, Broad and Comprehensive, each ringed in turn,
   its rug result shown when its step comes. Nothing fades, so every word stays readable. Plays once when it comes into view;
   "Play again" replays it; reduced motion shows the end. */
(function(){
const CAPS=["1. Listed causes only, or any cause.","2. Basic: both listed. Paint isn't: ✗","3. Broad: building any cause, contents listed: ✗","4. Comprehensive: any cause for both: ✓"];
const css=`.pfm .pfcap{margin:0 0 8px;font:700 15px/1.35 var(--body,system-ui,sans-serif);color:var(--accent);min-height:2.7em}
.pfm .pfr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 4px}
.pfm .pfrule{border:2px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--card);font:600 14px/1.35 var(--body,system-ui,sans-serif);color:var(--ink)}
.pfm .pfrule>b{display:block;font:800 15px var(--body,system-ui,sans-serif);margin-bottom:3px}
.pfm .pfrule.np{border-style:dashed} .pfm .pfrule.ar{border-color:#14a39a}
.pfm .pfex{margin:10px 0 6px;font:700 14.5px var(--body,system-ui,sans-serif);color:var(--ink)}
.pfm .pfg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.pfm .pfc{border:1px solid var(--line);border-radius:10px;padding:6px;background:var(--card);display:flex;flex-direction:column;gap:5px;min-width:0;transition:box-shadow .3s ease}
.pfm .pfn{display:block;font:800 14px var(--body,system-ui,sans-serif);text-align:center;hyphens:manual;-webkit-hyphens:manual;color:var(--ink)}   /* "Compre-hensive" breaks only at its soft hyphen */
.pfm .pfk{position:relative;border-radius:7px;padding:4px 5px;font:600 12.5px/1.25 var(--body,system-ui,sans-serif);color:var(--ink);overflow-wrap:anywhere;min-height:40px;display:flex;flex-direction:column;justify-content:center}
.pfm .pfk i{font-style:normal;font-weight:800;font-size:11.5px;letter-spacing:.03em;text-transform:uppercase;color:var(--muted)}
.pfm .pfk.np{border:2px dashed var(--line)} .pfm .pfk.ar{border:2px solid #14a39a}
.pfm .pfk.st{padding-right:24px}
.pfm .pfres{position:absolute;right:3px;top:50%;transform:translateY(-50%);font:900 19px var(--body,system-ui,sans-serif)}
.pfm .pfres.no{color:var(--muted)} .pfm .pfres.yes{color:var(--ok)}   /* coral is for a wrong pick only: "not paid" is grey */
.pfm .pfmem{margin:8px 0 0;font:700 14px var(--body,system-ui,sans-serif);color:var(--ink)}
.pfm[data-step="0"] .pfres,.pfm[data-step="1"] .c1 .pfres,.pfm[data-step="1"] .c2 .pfres,.pfm[data-step="2"] .c2 .pfres{visibility:hidden}
.pfm[data-step="1"] .c0,.pfm[data-step="2"] .c1,.pfm[data-step="3"] .c2{box-shadow:0 0 0 3px var(--accent)}
.pfm[data-step="0"] .pfr{box-shadow:0 0 0 3px var(--accent);border-radius:10px}
@media (prefers-reduced-motion:reduce){.pfm .pfc{transition:none}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function set(el,k){el.dataset.step=k;const c=el.querySelector(".pfcap");if(c)c.textContent=CAPS[k]}
function play(el){clearInterval(el._t);if(RM()){set(el,3);return}let k=0;set(el,0);el._t=setInterval(()=>{if(!el.isConnected||k>=3){clearInterval(el._t);return}set(el,++k)},2600)}
const io=window.IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!e.target._seen){e.target._seen=1;io.unobserve(e.target);play(e.target)}}),{threshold:.3}):null;
function watch(root){(root.matches&&root.matches("[data-pfm]")?[root]:[...(root.querySelectorAll?root.querySelectorAll("[data-pfm]"):[])]).forEach(el=>{if(el._pf)return;el._pf=1;el._seen=0;set(el,3);
  if(RM())return;if(io)io.observe(el);else play(el)})}
watch(document.body);
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)watch(n)}))).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("click",e=>{const b=e.target.closest('[data-pf="again"]');if(b){e.stopPropagation();play(b.closest("[data-pfm]"))}},true);
window.PFORMS={play,CAPS};
})();
