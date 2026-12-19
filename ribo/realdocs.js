/* Real documents (task 178): the side panel's "Real docs" tab.
   1. Our own annotated sample policy (a made-up insurer, "Sample Mutual", marked SAMPLE on every part): sample-policy.html (task 192).
   2. The OAP 1: opens in the Source tab, as before.
   3. Public insurer wordings that some questions were checked against. LINKS ONLY: none of their text is copied here.
      Each opens on the insurer's own site, in a new tab. Only where the site allows framing (headers checked with curl, Dec 17, 2026)
      can a wide screen also show it inside the panel, and only when asked.
   Under an answer whose Source names one of these wordings: a "See a real one" button that opens this tab at that wording. */
(function(){
const PUB=[
 {id:"td-home",re:/TD Insurance Homeowner/,name:"TD Insurance Homeowner policy",what:"Home insurance, Ontario. PDF on tdinsurance.com.",
  look:"Our home questions point to its Definitions, Coverages A to G, the Common Exclusions and the Basis of Settlement.",
  url:"https://www.tdinsurance.com/content/dam/tdinsurance/document/pdf/products-services/homeowner.pdf",frame:false},
 {id:"td-travel",re:/TD Insurance Emergency Travel Medical/,name:"TD Insurance Medical Travel Insurance Program",what:"Travel medical insurance. PDF on td.com.",
  look:"Our travel questions point to its Important Notice, the Annual Plan, the exclusions, Emergency Air Transportation and the definitions in Section 11.",
  url:"https://www.td.com/content/dam/tdinsurance/document/pdf/products-services/tdmmimedicalpolicy-en.pdf",frame:false},
 {id:"td-tci",re:/TD Insurance Trip Cancellation/,name:"TD Insurance Trip Cancellation & Interruption Plan",what:"Trip cancellation and interruption insurance. PDF on tdinsurance.com.",
  look:"Our questions point to its section on baggage and personal effects. Cancellation is before you leave; interruption is after.",
  url:"https://www.tdinsurance.com/content/dam/tdinsurance/document/pdf/products-services/trip-cancellation-interruption-plan-policy-of-insurance.pdf",frame:false},
 {id:"premier-cgl",re:/PS-CGL-2201/,name:"Premier Group CGL form PS-CGL-2201",what:"Commercial general liability for protection services firms. PDF on premiergroup.ca.",
  look:"Our commercial questions point to Coverages A to D, the Coverage A exclusions, and the definitions of occurrence and the products-completed operations hazard.",
  url:"https://premiergroup.ca/assets/PCFPSCGL2201.pdf",frame:true}
];
const SAMPLE={url:"sample-policy.html",name:"SAMPLE home policy, part by part (not a real policy)",
  what:"Our own made-up policy from a made-up insurer, in the six-part order real wordings use: declarations, insuring agreement, definitions, coverages, exclusions, conditions.",
  look:"Each part has a note on what the exam asks there, and the conditions part sums up the 15 statutory conditions Ontario sets for home policies (Insurance Act s. 148) in plain words; the auto policy has its own 13."};

const css=`
.rdocs h3{font:700 16px var(--display,inherit);margin:16px 0 6px}
.rdocs p{margin:0 0 8px}
.rdnote{color:var(--muted);font-size:14px}
.rdcard{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:0 0 10px;background:var(--card)}
.rdcard b{display:block} .rdcard small{display:block;color:var(--muted);margin:2px 0 6px}
.rdcard.rdcur{border-color:var(--accent);box-shadow:inset 4px 0 0 var(--accent)}
.rdgo,.rdsee button,.rdshow{display:inline-flex;align-items:center;gap:6px;margin:2px 8px 2px 0;padding:6px 12px;min-height:44px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--accent);font:600 14px var(--body,inherit);cursor:pointer;text-decoration:none;max-width:100%;text-align:left}
.rdgo:hover,.rdsee button:hover,.rdshow:hover{border-color:var(--accent)}
.rdsee{margin:6px 0 0}
.rdframe{display:block;width:100%;height:70vh;border:1px solid var(--line);border-radius:8px;margin:8px 0 0;background:#fff}
@media (max-width:640px){.rdshow,.rdframe{display:none}}
.rdgo.main{background:var(--accent);border-color:var(--accent);color:var(--paper)}
.rdsbar{display:flex;flex-wrap:wrap;align-items:center;gap:0;margin:0 0 8px}
.rdsample{display:block;width:100%;height:80vh;border:1px solid var(--line);border-radius:8px;background:#fff}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function card(d){return `<div class="rdcard" data-rd="${d.id}"><b>${esc(d.name)}</b><small>${esc(d.what)}</small><p>${esc(d.look)}</p>`+
  `<a class="rdgo" href="${d.url}" target="_blank" rel="noopener noreferrer">Opens the insurer's site</a>`+
  (d.frame?`<button type="button" class="rdshow" data-rd-frame="${d.id}">Show it here</button>`:"")+`</div>`}
function sample(){return `<div class="rdcard" data-rd="sample"><b>${esc(SAMPLE.name)}</b><small>${esc(SAMPLE.what)}</small><p>${esc(SAMPLE.look)}</p>`+
  `<button type="button" class="rdgo main" data-rd-sample>Open it here</button><a class="rdgo" href="${SAMPLE.url}" target="_blank" rel="noopener">Open as a page</a></div>`}

/* task 217: the sample policy inside the side panel, like the OAP 1 reader. Our own page in a same-origin frame, as tall as its content,
   so the panel scrolls it; its contents links scroll the panel. ‹ All real documents goes back to the list. */
function sampleView(head,body){head.textContent="SAMPLE home policy (not real)";
  body.innerHTML=`<div class="rdocs rdsv"><div class="rdsbar"><button type="button" class="rdgo" data-rd-list>‹ All real documents</button><a class="rdgo" href="${SAMPLE.url}" target="_blank" rel="noopener">Open as a page</a></div>
<iframe class="rdsample" src="${SAMPLE.url}?panel=1" title="SAMPLE home policy, part by part (not a real policy)"></iframe></div>`;
  const f=body.querySelector(".rdsample");
  const fit=()=>{try{const d=f.contentDocument;if(d&&d.body)f.style.height=Math.ceil(d.documentElement.scrollHeight)+"px"}catch(e){}};
  f.addEventListener("load",()=>{fit();let d;try{d=f.contentDocument}catch(e){return}if(!d)return;
    if(window.ResizeObserver)new ResizeObserver(fit).observe(d.body);
    d.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;const t=d.getElementById(a.getAttribute("href").slice(1));if(!t)return;
      e.preventDefault();body.scrollTop+=t.getBoundingClientRect().top+f.getBoundingClientRect().top-body.getBoundingClientRect().top-8})});
  body.scrollTop=0}

function view(head,body,key){if(key==="sample-doc")return sampleView(head,body);head.textContent="Real documents";
  body.innerHTML=`<div class="rdocs">
<p>What real policy documents look like, and where to find the parts the exam asks about.</p>
<h3>Annotated sample policy</h3>${sample()}
<h3>The OAP 1 (auto)</h3><p>The standard Ontario auto policy, from the exam book.</p><button type="button" class="rdgo" data-rd-oap>Open the OAP 1</button>
<h3>Public insurer wordings</h3><p class="rdnote">Some of our questions were checked against these. They belong to the insurers: we link to them and copy nothing. Wordings differ between insurers, and the exam tests the general rule.</p>
${PUB.map(card).join("")}</div>`;
  const c=key&&body.querySelector(`[data-rd="${key}"]`);
  if(c){c.classList.add("rdcur");requestAnimationFrame(()=>{body.scrollTop+=c.getBoundingClientRect().top-body.getBoundingClientRect().top-8})}}

document.addEventListener("click",e=>{
  const oap=e.target.closest&&e.target.closest("#side [data-rd-oap]");
  if(oap){if(window.SOURCE)SOURCE.book(oap);return}
  const sm=e.target.closest&&e.target.closest("#side [data-rd-sample]");
  if(sm){const s=document.querySelector("#side");sampleView(s.querySelector("#sideT"),s.querySelector(".sidebody"));return}
  const ls=e.target.closest&&e.target.closest("#side [data-rd-list]");
  if(ls){const s=document.querySelector("#side");view(s.querySelector("#sideT"),s.querySelector(".sidebody"),"sample");return}
  const fr=e.target.closest&&e.target.closest("#side [data-rd-frame]");
  if(fr){const d=PUB.find(x=>x.id===fr.dataset.rdFrame);if(!d||!d.frame)return;
    const f=document.createElement("iframe");f.className="rdframe";f.src=d.url;f.title=d.name+" (on the insurer's site)";f.referrerPolicy="no-referrer";
    fr.replaceWith(f);return}
  const see=e.target.closest&&e.target.closest("[data-rd-see]");
  if(see&&window.SIDE&&SIDE.docs){e.preventDefault();SIDE.docs(see.dataset.rdSee,see)}});

/* "See a real one" under an answer whose Source names a public wording (Practice feedback, a missed question in a round or mock review) */
const ROOTS=[["#quiz .fb",".explain"],["details.miss .mbody",".ex"]];
function scan(){for(const [r,t] of ROOTS)document.querySelectorAll(r).forEach(root=>{
  const txt=root.querySelector(t),ds=txt?PUB.filter(d=>d.re.test(txt.textContent)):[],k=ds.map(d=>d.id).join(",");
  let p=root.querySelector(":scope > .rdsee");if(p&&p.dataset.k===k)return;if(p)p.remove();if(!k)return;
  p=document.createElement("p");p.className="rdsee";p.dataset.k=k;p.setAttribute("data-noabbr","");p.setAttribute("data-nocite","");
  p.innerHTML=ds.map(d=>`<button type="button" data-rd-see="${d.id}">See a real one: ${esc(d.name)}</button>`).join("");
  root.appendChild(p)})}
let q=false;new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;scan()})}).observe(document.body,{childList:true,subtree:true,characterData:true});

window.REALDOCS={view,PUB,scan,sample:from=>window.SIDE&&SIDE.docs("sample-doc",from)};
})();
