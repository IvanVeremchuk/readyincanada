/* DC-PD + Collision at partial fault, as ONE calm screen (task 263). The picture for every fault-split sum: under the answer in Practice and in
   mock results, in the "?" panel (pics.js puts it there), and in the math recipes that are this sum (recipes.js).
   One fault slider. One damage bar, split in two: Collision takes the part you caused, DC-PD the part you did not. Each deductible is a red piece
   CUT OFF the end of its own part and dropped, with "−$X". Two big pay numbers, and "You pay $X". No steps, no Next.
   The explanation is in layers you tap, not paragraphs:
     - one fixed line under the slider: "Not your fault → DC-PD. Your fault → Collision."
     - a tap (or a mouse hover) on a part of the bar or on a red piece shows ONE line under the bar: the site glossary's own meaning with its cite
       (gloss.js: DC-PD, Collision or Upset, Deductible, DC-PD deductible, Collision deductible) and that thing's sum; a second tap closes it
     - "How it works": three short numbered lines, closed until tapped (the wording is the site's own: recipes 1 and 3, the Course's DC-PD line)
   The numbers are the card's own: el({bill, f, dc, co}) = damage, your fault in %, the DC-PD deductible, the Collision deductible.
     dc / co: a number (0 = no deductible), "none" (co only: no Collision coverage, so you pay that part), null = the question doesn't give it.
   The slider starts at the card's fault % and stops at 0, 25, 50, 75, 100 and the card's own %.
   forQ(q, d) reads the numbers from a question: its dp or rc numbers (mock files), else pics.js's own fault parse (d). It answers only when the
   sum it works out equals the question's key; otherwise null, and the page keeps the picture it had.
   Colours: teal = DC-PD, amber = Collision, red = cut off (yours to pay). Source: OAP 1 s. 6.4.2; s. 7.3. Nothing here is read aloud (data-noread).
   Task 323: slip(q, pick) is a small "Your answer" step above this picture when the wrong option picked is a known mistake (see below). */
(function(){
const r2=n=>Math.round(n*100)/100;
const money=n=>{n=r2(n);return (n<0?"−$":"$")+Math.abs(n).toLocaleString("en-US",Number.isInteger(n)?{}:{minimumFractionDigits:2,maximumFractionDigits:2})};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");

/* ---- the sum: every number the screen shows ---- */
function calc(c,fault){const d=100-fault,f=fault,o={d,f};
  o.dMode=typeof c.dc==="number"?"ded":"na";o.cMode=typeof c.co==="number"?"ded":c.co==="none"?"none":"na";
  o.dDam=r2(c.bill*d/100);o.cDam=r2(c.bill*f/100);
  o.dDed=o.dMode==="ded"?r2(c.dc*d/100):0;o.cDed=o.cMode==="ded"?r2(c.co*f/100):0;
  o.dPay=o.dMode==="ded"?r2(o.dDam-o.dDed):null;o.cPay=o.cMode==="ded"?r2(o.cDam-o.cDed):o.cMode==="none"?0:null;
  o.tot=r2((o.dPay||0)+(o.cPay||0));
  o.you=o.dMode==="na"||o.cMode==="na"?null:r2(o.dDed+(o.cMode==="none"?o.cDam:o.cDed));
  return o}

const CSS=`.dx{--xbg:#0f1a1f;--xcard:#16252b;--xline:#24383f;--xtext:#e8f1f0;--xmuted:#9db3b1;--xd:#5fc6b5;--xc:#f2b866;--xred:#ff7b6b;--xp:25;
 box-sizing:border-box;max-width:460px;margin:0 auto;padding:16px 14px 12px;display:flex;flex-direction:column;gap:18px;background:var(--xbg);color:var(--xtext);border-radius:14px;
 font:16px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;text-align:left;-webkit-tap-highlight-color:transparent;font-variant-numeric:tabular-nums}
.dx *,.dx *::after{box-sizing:border-box} .dx b,.dx strong{font-weight:800}
.dx button{font:inherit;margin:0;padding:0;border:0;background:none;color:inherit;text-transform:none;letter-spacing:0;box-shadow:none;min-height:0;border-radius:0;cursor:pointer;text-align:inherit}
.dxfl{display:flex;justify-content:space-between;align-items:baseline} .dxfl span{font-size:18px;color:var(--xmuted)} .dxfv{font-size:40px;line-height:1.1;color:var(--xc)}
.dx input.dxrng{-webkit-appearance:none;appearance:none;width:100%;height:48px;margin:0;padding:0;border:0;background:transparent;touch-action:pan-y;cursor:pointer;display:block}
.dx input.dxrng:focus{outline:none} .dx input.dxrng:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 2px #fff,0 0 0 6px rgba(242,184,102,.6)}
.dx input.dxrng::-webkit-slider-runnable-track{height:16px;border-radius:8px;background:linear-gradient(to right,var(--xc) 0,var(--xc) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) 100%)}
.dx input.dxrng::-moz-range-track{height:16px;border-radius:8px;background:linear-gradient(to right,var(--xc) 0,var(--xc) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) 100%)}
.dx input.dxrng::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:38px;height:38px;border-radius:50%;background:#fff;border:4px solid var(--xbg);box-shadow:0 0 0 2px #fff,0 3px 10px rgba(0,0,0,.5);margin-top:-11px}
.dx input.dxrng::-moz-range-thumb{width:30px;height:30px;border-radius:50%;background:#fff;border:4px solid var(--xbg);box-shadow:0 0 0 2px #fff}
.dxticks{display:flex;justify-content:space-between;gap:6px;margin-top:4px}
.dx .dxticks button{flex:1 1 0;min-width:0;max-width:56px;height:48px;border-radius:12px;border:1px solid var(--xline);color:var(--xmuted);font-size:17px;font-weight:700;text-align:center}
.dx .dxticks button.cur{background:#fff;color:var(--xbg);border-color:#fff}
.dxrule{margin:12px 0 0;font-size:14.5px;line-height:1.35;color:var(--xmuted);text-align:center} .dxrule span{white-space:nowrap} .dxrule b.d{color:var(--xd)} .dxrule b.c{color:var(--xc)}
.dxtotal{font-size:18px;color:var(--xmuted);margin-bottom:10px} .dxtotal b{color:var(--xtext);font-size:22px}
.dxbar{position:relative;height:52px;display:flex;margin-bottom:76px} .dx.nocuts .dxbar{margin-bottom:16px}
.dxseg{position:relative;height:100%;transition:width .35s cubic-bezier(.3,.8,.3,1)} .dxseg.c{--c:var(--xc)} .dxseg.d{--c:var(--xd)}
.dx .dxkeep{position:absolute;left:0;top:0;bottom:0;background:var(--c)} .dx .dxseg.c .dxkeep{border-radius:10px 0 0 10px} .dx .dxseg.d .dxkeep{border-left:2px solid var(--xbg)}
.dx .dxseg.d.all .dxkeep{border-left:0;border-radius:10px 0 0 10px} .dx .dxseg.nocut.d .dxkeep,.dx .dxseg.nocut.c.all .dxkeep{border-top-right-radius:10px;border-bottom-right-radius:10px}
.dx .dxseg.na .dxkeep{opacity:.4} .dx .dxseg.none .dxkeep{background:repeating-linear-gradient(135deg,rgba(255,123,107,.3) 0 6px,transparent 6px 12px);border:2px dashed var(--xred)}
.dxhole{position:absolute;right:0;top:0;bottom:0;border:2px dashed var(--xred);border-left:0;pointer-events:none} .dxseg.d .dxhole,.dxseg.c.all .dxhole{border-radius:0 10px 10px 0}
.dx .dxbit{position:absolute;right:0;top:0;bottom:0;min-width:3px;background:var(--xred);border-radius:3px;transform:translate(2px,30px) rotate(8deg);transform-origin:left top}
.dx .dxbit::after{content:"";position:absolute;inset:-6px -12px}
.dx .dxtag{position:absolute;top:100%;right:0;margin-top:30px;min-height:44px;padding:0 2px;font-size:20px;font-weight:800;color:var(--xred);white-space:nowrap}
.dxseg.zero .dxkeep,.dxseg.zero .dxhole,.dxseg.zero .dxbit,.dxseg.zero .dxtag,.dxseg.nocut .dxhole,.dxseg.nocut .dxbit,.dxseg.nocut .dxtag{display:none}
.dx .on.dxkeep{box-shadow:inset 0 0 0 3px #fff} .dx .on.dxbit{box-shadow:0 0 0 2px #fff} .dx .on.dxtag{text-decoration:underline;text-underline-offset:4px}
.dx.go .dxbit{animation:dxdrop .7s .3s ease-in both} .dx.go .dxtag,.dx.go .dxhole{animation:dxlate .7s .3s linear both}
@keyframes dxdrop{0%,30%{transform:none;background:var(--c)}45%{background:var(--xred)}100%{transform:translate(2px,30px) rotate(8deg);background:var(--xred)}}
@keyframes dxlate{0%,55%{opacity:0}100%{opacity:1}}
.dxtip{min-height:44px;margin:0 0 14px;padding:9px 12px;border-radius:10px;background:var(--xcard);border-left:4px solid var(--xline);font-size:15px;line-height:1.4;color:var(--xtext)}
.dxtip.hint{background:none;border-left-color:transparent;color:var(--xmuted);font-size:14px;padding:9px 0;text-align:center}
.dxtip[data-k=d]{border-left-color:var(--xd)} .dxtip[data-k=c]{border-left-color:var(--xc)} .dxtip[data-k=dd],.dxtip[data-k=cd]{border-left-color:var(--xred)}
.dxtn{font-weight:800} .dxtip[data-k=d] .dxtn{color:var(--xd)} .dxtip[data-k=c] .dxtn{color:var(--xc)} .dxtip[data-k=dd] .dxtn,.dxtip[data-k=cd] .dxtn{color:var(--xred)}
.dxts{display:block;margin-top:4px;font-weight:800} .dxtip[data-k=dd] .dxts,.dxtip[data-k=cd] .dxts{color:var(--xred)}
.dxpays{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end} .dxpay{min-width:0;font-size:17px;line-height:1.2;color:var(--c)} .dxpl{display:block} .dxpay.c{--c:var(--xc)} .dxpay.d{--c:var(--xd);text-align:right}
.dxpay b{display:inline-block;white-space:nowrap;font-size:38px;line-height:1.1;margin-top:2px} .dxpay.na{--c:var(--xmuted)} .dxpay.none{--c:var(--xred)}
.dxtot{text-align:center;font-size:17px;color:var(--ink);padding-top:8px} .dxtot b{font-size:22px;margin-left:6px} .dxtot[hidden]{display:none}   /* task 385h: a question that asks for the total sees it */
.dxyou{text-align:center;font-size:22px;color:var(--xmuted);padding-top:14px;border-top:1px solid var(--xline)} .dxyou b{color:var(--xred);font-size:30px;margin-left:6px} .dxyou[hidden]{display:none}
.dxmore{text-align:center} .dx .dxhow{min-height:44px;padding:0 14px;border:1px solid var(--xline);border-radius:22px;color:var(--xmuted);font-size:15px;font-weight:700}
.dx .dxhow::after{content:"";display:inline-block;width:7px;height:7px;margin:0 0 3px 9px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}
.dx .dxhow[aria-expanded=true]::after{transform:rotate(-135deg);margin-bottom:-2px}
.dxhowl{margin:10px 0 0;padding:0 0 0 22px;text-align:left;font-size:15px;line-height:1.4;color:var(--xtext)} .dxhowl li{margin:0 0 6px;padding:0} .dxhowl[hidden]{display:none}
.dxcite{font-size:11px;color:var(--xmuted);text-align:center;opacity:.85}
.qpic.qdx{padding:0;border:0;background:none} .qpic.qdx .pfdr{margin-bottom:8px}
@media (prefers-reduced-motion:reduce){.dx *,.dx *::after{transition:none !important;animation:none !important}}`;
let styled=false;
function style(){if(styled)return;styled=true;const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s)}

/* ---- the words: the site glossary's own lines (gloss.js), never a meaning written here ---- */
const gl=name=>{const G=window.GLOSSARY,e=G&&G.find?G.find(name):null;return e&&e.meaning?e.meaning:""};
const upTo=(m,cite)=>{const i=m.indexOf(cite);return i<0?m:m.slice(0,i+cite.length)+"."};   // a long glossary line, cut after the cite that is about this picture
const first=m=>m?m.split(";")[0].trim().replace(/\.?$/,"."):"";
const pc=v=>v+"%";
function tipOf(c,o,k){const B=money(c.bill);
  if(k==="d")return {name:c.name,text:upTo(gl("DC-PD"),"(OAP 1, 6.1)"),sum:expr(mul(c.bill,o.d),[],o.dDam)};
  if(k==="c")return {name:"Collision",text:upTo(gl("Collision or Upset"),"(OAP 1, 7.3)").replace(/^Upset means[^.]*\.\s*/,""),sum:o.cMode==="none"?`No Collision here: you pay this ${money(o.cDam)}`:expr(mul(c.bill,o.f),[],o.cDam)};
  if(k==="dd")return {name:c.name+" deductible",text:(first(gl("Deductible"))+" "+gl("DC-PD deductible")).trim(),sum:expr(mul(c.dc,o.d),[],o.dDed)+" comes off"};
  if(k==="cd")return {name:"Collision deductible",text:(first(gl("Deductible"))+" "+gl("Collision deductible")).trim(),sum:expr(mul(c.co,o.f),[],o.cDed)+" comes off"};
  return null}
// "How it works": the site's own lines (recipe 1's trap and the Course's DC-PD line; the night-before line on deductibles; the policy's example in the Laws page)
const how=n=>[`In Ontario with another insured car (OAP 1, 6.1), ${n} pays what the other driver caused; Collision, if bought, your at-fault part.`,
  `Each deductible counts only at its own %: ${n}'s × your not-at-fault %, Collision's × your at-fault %.`,
  `You pay the deductible pieces yourself, and the at-fault part too if you have no Collision or All Perils (OAP 1, 7.1.2).`];

const seg=(L,what)=>`<div class="dxseg ${L}"><button type="button" class="dxkeep" data-tip="${L}" aria-label="${what}'s part of the damage"></button><span class="dxhole"></span><button type="button" class="dxbit" data-tip="${L}d" aria-label="${what} deductible, cut off"></button><button type="button" class="dxtag" data-tip="${L}d"></button></div>`;

/* ---- one picture ---- */
function el(c){style();c=Object.assign({auto:true},c);c.name="DC-PD";   // the site's spelling everywhere in the picture, whatever the question writes
  if(c.dc===undefined)c.dc=null;if(c.co===undefined)c.co=null;
  const root=document.createElement("div");root.className="dx"+(c.dc>0||c.co>0?"":" nocuts");root.dataset.noread="";root.dataset.noabbr="";root.dataset.nogloss="";   // its words are explained by its own tap lines: no underlines inside
  const stops=[0,25,50,75,100].concat(c.f).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b),N=esc(c.name);
  root.innerHTML=`<div class="dxf"><div class="dxfl"><span>Your fault</span><strong class="dxfv"></strong></div>
<input class="dxrng" type="range" min="0" max="100" step="1" aria-label="Your fault, percent">
<div class="dxticks">${stops.map(v=>`<button type="button" data-v="${v}">${v}</button>`).join("")}</div>
<p class="dxrule"><span>Not your fault → <b class="d">${N}</b>.</span> <span>Your fault → <b class="c">Collision</b>.</span></p></div>
<div class="dxb"><div class="dxtotal"><b>${money(c.bill)}</b> damage</div>
<div class="dxbar">${seg("c","Collision")}${seg("d",N)}</div>
<div class="dxtip hint" role="status"></div>
<div class="dxpays"><div class="dxpay c"><span class="dxpl"></span><b></b></div><div class="dxpay d"><span class="dxpl"></span><b></b></div></div></div>
<div class="dxtot" hidden>Together they pay<b class="dxtv"></b></div>
<div class="dxyou">You pay<b class="dxyv"></b></div>
<div class="dxmore"><button type="button" class="dxhow" aria-expanded="false">How it works</button><ol class="dxhowl" hidden>${how(N).map(t=>`<li>${t}</li>`).join("")}</ol></div>
<div class="dxcite">${esc(c.cite||"OAP 1 s. 6.4.2; s. 7.3")}</div>`;
  const $=s=>root.querySelector(s),rng=$(".dxrng"),tipEl=$(".dxtip"),bar=$(".dxbar"),howB=$(".dxhow"),howL=$(".dxhowl");
  const S={c:$(".dxseg.c"),d:$(".dxseg.d")},P={c:$(".dxpay.c"),d:$(".dxpay.d")};
  let fault=c.f,tip="",pinned=false;
  const now=()=>calc(c,fault);
  const fit=(b,max,min)=>{b.style.fontSize="";if(!b.parentNode.clientWidth)return;let fs=max;while(b.offsetWidth>b.parentNode.clientWidth-6&&fs>min){fs-=2;b.style.fontSize=fs+"px"}};

  function setSeg(L,part,cut,mode,all){const s=S[L],show=part>0,hasCut=show&&mode==="ded"&&cut>0,pct=hasCut?cut/part*100:0;
    s.style.width=(c.bill>0?part/c.bill*100:0)+"%";s.classList.toggle("zero",!show);s.classList.toggle("nocut",!hasCut);s.classList.toggle("all",all);
    s.classList.toggle("na",mode==="na");s.classList.toggle("none",mode==="none");
    s.querySelector(".dxkeep").style.width=(100-pct)+"%";s.querySelector(".dxhole").style.width=s.querySelector(".dxbit").style.width=pct+"%";
    s.querySelector(".dxtag").textContent="−"+money(cut)}
  // the two "−$X" labels never leave the bar and never sit on each other
  function tags(){const tc=S.c.querySelector(".dxtag"),td=S.d.querySelector(".dxtag");tc.style.transform=td.style.transform="";if(!root.clientWidth)return;
    const b=bar.getBoundingClientRect(),rc=tc.getBoundingClientRect(),rd=td.getBoundingClientRect();let x=0;
    if(rc.width&&rd.width&&rc.right+8>rd.left)x=rd.left-8-rc.right;if(rc.width&&rc.left+x<b.left)x=b.left-rc.left;
    if(x)tc.style.transform=`translateX(${x}px)`;
    if(rc.width&&rd.width&&rc.right+x+8>rd.left)td.style.transform=`translateX(${Math.min(0,b.right-rd.right)}px)`}
  function payCell(L,o){const p=P[L],mode=L==="c"?o.cMode:o.dMode,part=L==="c"?o.cDam:o.dDam,pay=L==="c"?o.cPay:o.dPay,nm=L==="c"?"Collision":c.name;
    p.className="dxpay "+L+(mode==="ded"?"":" "+mode);
    p.querySelector(".dxpl").textContent=mode==="ded"?nm+" pays":mode==="none"?"No Collision: you pay":L==="c"?"Collision, if you bought it":nm+", before its deductible";
    const b=p.querySelector("b");b.textContent=money(mode==="ded"?pay:part);fit(b,38,22)}
  function showTip(){const o=now(),t=tip?tipOf(c,o,tip):null;root.dataset.tip=tip;
    root.querySelectorAll("[data-tip]").forEach(e=>e.classList.toggle("on",!!tip&&e.dataset.tip===tip));
    if(!t){tipEl.className="dxtip hint";tipEl.removeAttribute("data-k");tipEl.textContent="Tap a part of the bar to see what it is.";return}
    tipEl.className="dxtip";tipEl.dataset.k=tip;
    tipEl.innerHTML=`<span class="dxtn">${esc(t.name)}.</span> <span class="dxtm">${esc(t.text)}</span><span class="dxts">${esc(t.sum)}</span>`}
  function render(v,animate){fault=v;const o=now();root.style.setProperty("--xp",v);root.dataset.f=v;rng.value=v;rng.setAttribute("aria-valuetext",v+"%");
    $(".dxfv").textContent=v+"%";root.querySelectorAll(".dxticks button").forEach(b=>b.classList.toggle("cur",+b.dataset.v===v));
    setSeg("c",o.cDam,o.cDed,o.cMode,v===100);setSeg("d",o.dDam,o.dDed,o.dMode,v===0);payCell("c",o);payCell("d",o);
    const y=$(".dxyou");y.hidden=o.you==null;$(".dxyv").textContent=o.you==null?"":money(o.you);
    const tt=$(".dxtot"),both=(o.cPay||0)>0&&(o.dPay||0)>0;tt.hidden=!(c.ask==="t"&&both);$(".dxtv").textContent=c.ask==="t"&&both?money(o.tot):"";
    if(tip&&((tip==="cd"&&!(o.cMode==="ded"&&o.cDed>0))||(tip==="dd"&&!(o.dMode==="ded"&&o.dDed>0))||(tip==="c"&&!(o.cDam>0))||(tip==="d"&&!(o.dDam>0)))){tip="";pinned=false}
    showTip();tags();
    if(animate){root.classList.remove("go");void root.offsetWidth;root.classList.add("go")}}
  const near=v=>stops.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a,stops[0]);

  /* ---- controls ---- */
  rng.addEventListener("input",()=>{const v=near(+rng.value);if(v!==fault)render(v,true);else rng.value=v});
  rng.addEventListener("keydown",e=>{const i=stops.indexOf(fault),to={ArrowLeft:i-1,ArrowDown:i-1,PageDown:i-1,ArrowRight:i+1,ArrowUp:i+1,PageUp:i+1,Home:0,End:stops.length-1}[e.key];
    if(to===undefined)return;e.preventDefault();const v=stops[Math.max(0,Math.min(stops.length-1,to))];if(v!==fault)render(v,true)});
  $(".dxticks").addEventListener("click",e=>{const b=e.target.closest("button");if(b)render(+b.dataset.v,true)});
  // a tap pins the line (a second tap on the same thing closes it); a mouse over a part shows it while nothing is pinned
  root.addEventListener("click",e=>{e.stopPropagation();const t=e.target.closest("button[data-tip]");if(!t)return;   // a tap inside never folds the card or the mock answer it sits in
    if(pinned&&tip===t.dataset.tip){tip="";pinned=false}else{tip=t.dataset.tip;pinned=true}showTip()});
  root.addEventListener("pointerover",e=>{const t=e.pointerType==="mouse"&&e.target.closest?e.target.closest("button[data-tip]"):null;if(t&&!pinned&&tip!==t.dataset.tip){tip=t.dataset.tip;showTip()}});
  root.addEventListener("pointerout",e=>{if(e.pointerType!=="mouse"||pinned||!tip)return;const to=e.relatedTarget&&e.relatedTarget.closest?e.relatedTarget.closest("button[data-tip]"):null;if(!to){tip="";showTip()}});
  howB.addEventListener("click",()=>{const open=howL.hidden;howL.hidden=!open;howB.setAttribute("aria-expanded",String(open));if(open)seen(howL)});
  // the opened lines are brought into view, above any bar stuck to the bottom of the screen (the answer's Next bar on a phone)
  function seen(e){e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();let lim=innerHeight;
    document.elementsFromPoint(Math.max(2,Math.min(innerWidth-2,r.left+20)),innerHeight-6).forEach(n=>{for(;n&&n.nodeType===1&&n!==document.body&&!n.contains(root);n=n.parentElement){
      const p=getComputedStyle(n).position;if(p==="sticky"||p==="fixed"){const t=n.getBoundingClientRect().top;if(t>innerHeight/2)lim=Math.min(lim,t)}}});
    if(r.bottom>lim-8)window.scrollBy(0,r.bottom-lim+12)}
  // on a phone the picture also takes the side padding of the box it is in (never over its border)
  function bleed(){root.style.marginLeft=root.style.marginRight="";const card=root.closest(".qinl,.qcard,details.miss,.mrpicbox");
    if(card&&root.clientWidth<360){const r=root.getBoundingClientRect(),k=card.getBoundingClientRect(),cs=getComputedStyle(card),side=(gap,b)=>Math.min(18,Math.max(0,Math.floor(gap-parseFloat(b)-2)));
      const l=side(r.left-k.left,cs.borderLeftWidth),rt=side(k.right-r.right,cs.borderRightWidth);if(l)root.style.marginLeft=-l+"px";if(rt)root.style.marginRight=-rt+"px"}}
  // watched only once it is on the page (the page also builds a picture just to see if there is one, and drops it): a new width lays it out again;
  // the red pieces drop once when it first comes into view in each place it is put (under the answer, then in the "?" panel)
  requestAnimationFrame(()=>{if(!root.isConnected)return;
    if(window.ResizeObserver){let w=-1;new ResizeObserver(()=>{const n=root.clientWidth;if(n===w)return;w=n;if(n){bleed();render(fault,false)}}).observe(root)}
    if(c.auto&&window.IntersectionObserver){let at=null;new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&at!==root.parentNode){at=root.parentNode;render(fault,true)}}),{threshold:.5}).observe(root)}});
  render(c.f,false);
  // for the page and its checks: the card, the stops, the settled numbers, and the controls without a pointer
  root.DX={card:c,stops,now,set(v){render(near(v),false)},tip(k){tip=k||"";pinned=!!k;showTip()},tipOf:k=>tipOf(c,now(),k)};
  return root}

/* ---- a question's own numbers, only when they give its key ---- */
const keyNums=q=>(String(q.o[q.a]).match(/\$\d[\d,]*(?:\.\d\d)?/g)||[]).map(s=>+s.replace(/[$,]/g,""));
function forQ(q,d){if(!q||!q.o||q.a==null)return null;const noCol=/\bno collision\b/i.test(q.q),src=q.dp||q.rc;let c=null;
  if(src)c={f:src.f,bill:src.bill,dc:src.dc,co:src.co};
  else if(d&&d.kind==="fault"&&d.L)c={f:Math.round(d.f*100),bill:d.L,dc:d.Dd,co:d.Dc};
  if(!c||!(c.bill>0)||!(c.f>=0&&c.f<=100)||c.f!==Math.round(c.f))return null;
  if(c.dc==null)c.dc=null;if(c.co==null)c.co=noCol?"none":null;
  if(typeof c.dc!=="number"&&typeof c.co!=="number")return null;
  const o=calc(c,c.f),K=keyNums(q),eq=(a,b)=>a!=null&&Math.abs(a-b)<.005,both=o.dMode==="ded"&&o.cMode==="ded";
  if(K.length===1){const k=K[0];c.ask=both&&eq(o.tot,k)&&!/\bcollision (coverage )?pay/i.test(q.q)?"t":eq(o.dPay,k)&&o.dMode==="ded"?"d":eq(o.cPay,k)&&o.cMode==="ded"?"c":both&&eq(o.tot,k)?"t":eq(o.you,k)?"y":null}
  else if(K.length===2&&both&&((eq(o.dPay,K[0])&&eq(o.cPay,K[1]))||(eq(o.dPay,K[1])&&eq(o.cPay,K[0]))))c.ask="dc";
  if(!c.ask)return null;
  return c}
// the same answer everywhere on the page (pics.js for the picture, explainers.js and recipes.js so no second DC-PD picture is offered): pics.js's own parse first
function ofQ(q){let d=null;try{d=window.PICS&&PICS.parse?PICS.parse(q):null}catch(e){}return forQ(q,d&&d.kind==="fdr"?d.bar:d)}
/* ---- task 323: "Your answer", one small step above this picture when the option picked is a known wrong sum ----
   slipOf(c, q, pick) finds the mistake from the question's own numbers (c = ofQ(q)); slip(q, pick) draws it. Nothing for the key, for no pick,
   or when no mistake matches (within $1). The checks run in a fixed order, so a tie (fault 0% or 100%) always gives the same one:
     one coverage asked: no deductible cut · the deductible at the other % · the full deductible · the other coverage's deductible · half of it ·
       the whole damage · what the other coverage pays · the other part of the damage · the right sum at another fault % (0, 25, 50, 75, 100);
     both (the total, "X from DC-PD; Y from Collision", or what the driver pays): each deductible cut in full, not at all, at the other %, or right;
       then only DC-PD's part, the other coverage's deductible, another fault %.
   An option with words the key does not have ("$5,700 from Collision") is not matched by sum. A question can carry its own lines for its options,
   ml: {"option text": "line"} (or {l: "line", cut: n}: the deductible piece that option cut); a line there wins, and is the only step where no sum matches.
   The picture is the bar of the picture below it (amber = Collision's part, teal = DC-PD's part, to scale) with each deductible a red piece CUT OFF
   its part's end. Under the cut: the picked piece next to the right one, drawn to one scale with each other (larger than life, so two sizes can be told
   apart); they drop once. A red bracket or mark above the bar shows a wrong part of the damage or a wrong fault %. ONE line says the mistake;
   a tap on the step shows the picked sum and the right one with the question's numbers. Nothing here is read aloud. */
const amts=s=>(String(s).match(/\$\d[\d,]*(?:\.\d\d)?/g)||[]).map(x=>+x.replace(/[$,]/g,""));
const bare=s=>String(s).replace(/\$\d[\d,]*(?:\.\d\d)?/g,"$").replace(/\s+/g," ").trim();
const near=(a,b)=>Math.abs(a-b)<=1;
const mul=(a,p)=>p===100?money(a):`${money(a)} × ${p} ÷ 100`;
/* a sum in words the calculator can follow (task 458): one simple calculation at a time, each with its result, so × ÷ and − never meet in one line and no
   brackets are needed: "$6,000 × 80 ÷ 100 = $4,800; $300 × 80 ÷ 100 = $240; $4,800 − $240 = $4,560". A lone number stays "$6,000", not "$6,000 = $6,000" */
const expr=(first,terms,val)=>{const out=[],all=[["",first]].concat(terms).filter(x=>x[1]);if(!all.length)return money(val);
  if(all.length===1)return /[×−+]/.test(all[0][1])?all[0][1]+" = "+money(val):money(val);
  const s=all.map(([sg,t],i)=>{const m=t.match(/^\$([\d,.]+) × ([\d.]+) ÷ 100$/);let v=t;if(m){v=money(+m[1].replace(/,/g,"")*+m[2]/100);out.push(t+" = "+v)}return (i?" "+sg+" ":"")+v}).join("");
  return out.concat(s+" = "+money(val)).join("; ")};
// "$2,900 from DC-PD; nothing from Collision", "DCPD $5,700 and Collision $3,800": {d, c}, or null
function pairOf(s){const o={};for(const part of String(s).split(/;|\band\b/)){const k=/\bDC-?PD\b/i.test(part)?"d":/\bCollision\b/i.test(part)?"c":null;if(!k)continue;
  const a=amts(part),v=a.length===1?a[0]:!a.length&&/\bnothing\b/i.test(part)?0:null;if(v==null||k in o)return null;o[k]=v}
  return "d" in o&&"c" in o?o:null}
const NAME={d:"DC-PD",c:"Collision"};

/* one coverage asked (s = "d" or "c"): the picked value v */
function oneOf(c,s,v,hc){const F=c.f,D=c.bill,p=s==="d"?100-F:F,o=100-p,ded=s==="d"?c.dc:c.co,xd=s==="d"?c.co:c.dc,S=NAME[s],X=NAME[s==="d"?"c":"d"];
  if(typeof ded!=="number")return null;
  const P=r2(D*p/100),O=r2(D*o/100),ok=r2(ded*p/100),right=r2(P-ok),base=mul(D,p),oth=s==="d"?[0,F]:[F,100];
  const cut=(n,pp)=>({v:r2(n*pp/100),t:n>0&&pp>0?mul(n,pp):""}),okC=cut(ded,p),all=p===100?"all of it":p+"% of it";
  const mk=(k,line,from,ft,cv,more)=>Object.assign({k,line,ask:s,F,D,val:r2(from-cv.v),right,pcs:{[s]:{you:cv.v,ok}},
    you:[{s:expr(ft,[["−",cv.t]],from-cv.v)}],okSum:[{s:expr(base,[["−",okC.t]],right)}]},more||{});
  if(hc!=null)return mk("cut","",P,base,{v:hc,t:money(hc)});
  const T=[];
  if(ded>0&&p>0){T.push(mk("none",`You cut no deductible. ${S} cuts ${all}.`,P,base,cut(0,0)));
    if(o>0&&o!==p)T.push(mk("pct",`You cut ${o}% of the deductible. ${S} cuts ${p}%.`,P,base,cut(ded,o)));
    if(p<100)T.push(mk("full",`You cut the full deductible. ${S} cuts ${p}% of it.`,P,base,cut(ded,100)))}
  if(typeof xd==="number"&&xd>0&&xd!==ded&&p>0){T.push(mk("dedx",`You cut the ${X} deductible. ${S}'s is ${money(ded)}.`,P,base,cut(xd,100)));
    if(p<100)T.push(mk("dedx",`You cut the ${X} deductible. ${S}'s is ${money(ded)}.`,P,base,cut(xd,p)))}
  if(ded>0&&p>0&&p!==50&&o!==50)T.push(mk("half",`You cut half the deductible. ${S} cuts ${all}.`,P,base,cut(ded,50)));
  if(p<100){const br={a:0,b:100,amt:D},pays=p>0?`${S} pays ${p}% of it.`:`${S} pays nothing at ${s==="d"?"100% at fault":"0% at fault"}.`;
    for(const cv of [cut(ded,100),cut(0,0),cut(ded,p),cut(ded,o)])T.push(mk("whole",`You took the whole damage. ${pays}`,D,money(D),cv,{br}))}
  if(typeof xd==="number"&&o>0){const xv=cut(xd,o);T.push(mk("swap",`You gave what ${X} pays. The question asks for ${S}.`,O,mul(D,o),xv,{br:{a:oth[0],b:oth[1],amt:O},pcs:{[s]:{you:null,ok}}}))}
  if(o>0&&p>0){const line=s==="d"?`You took the at-fault ${o}%. DC-PD pays the other driver's ${p}%.`:`You took the not-at-fault ${o}%. Collision pays the at-fault ${p}%.`;
    for(const cv of [cut(ded,o),cut(ded,100),cut(ded,p),cut(0,0)])T.push(mk("other",line,O,mul(D,o),cv,{br:{a:oth[0],b:oth[1],amt:O}}))}
  for(const g of [0,25,50,75,100]){if(g===F)continue;const pg=s==="d"?100-g:g;
    for(const cv of ded>0&&pg>0?[cut(ded,pg),cut(0,0)]:[cut(0,0)])T.push(mk("fault",`You used ${g}% at fault. Here it is ${F}%.`,r2(D*pg/100),mul(D,pg),cv,{g}))}
  return T.find(m=>near(m.val,v)&&!near(m.val,right))||null}

/* both coverages: mode "t" (the total), "dc" (each one's amount), "y" (what the driver pays); the picked value v (a number, or {d, c}) */
function twoOf(c,mode,v){const F=c.f,N=100-F,D=c.bill,dd=c.dc,noC=c.co==="none",cd=noC?0:c.co;
  if(typeof dd!=="number"||!(typeof c.co==="number"||(mode==="y"&&noC)))return null;
  const dP=r2(D*N/100),cP=r2(D*F/100),pct={own:[N,F],full:[100,100],none:[0,0],swap:[F,N]};
  const dT=pp=>dd>0&&pp>0?mul(dd,pp):"",cT=pp=>cd>0&&pp>0?mul(cd,pp):"";
  // one reading: DC-PD's deductible at dp %, Collision's at cp %, the parts at fault g
  const read=(k,line,dp,cp,g,more)=>{const n=100-g,dPart=r2(D*n/100),cPart=r2(D*g/100),dc=r2(dd*dp/100),cc=r2(cd*cp/100),m={k,line,ask:mode,F,D,pcs:{d:{you:dc,ok:r2(dd*N/100)},c:{you:cc,ok:r2(cd*F/100)}}};
    if(g!==F)m.g=g;if(noC)m.pcs.c=null;
    if(mode==="t"){m.val=r2(D-dc-cc);m.you=[{s:expr(money(D),[["−",dT(dp)],["−",cT(cp)]],m.val)}]}
    else if(mode==="dc"){m.val={d:r2(dPart-dc),c:r2(cPart-cc)};if(m.val.d<0||m.val.c<0)return null;
      m.you=[{l:"DC-PD",s:expr(mul(D,n),[["−",dT(dp)]],m.val.d)},{l:"Collision",s:expr(mul(D,g),[["−",cT(cp)]],m.val.c)}]}
    else{m.val=r2(dc+(noC?cPart:cc));m.you=[{s:expr(dT(dp),[["+",noC?mul(D,g):cT(cp)]],m.val)}]}
    return Object.assign(m,more||{})};
  const ok=read("ok","",N,F,F),right=ok.val;
  const rule=`DC-PD's counts at ${N}%, Collision's at ${F}%.`,T=[];
  [["cfull","own","full",`You cut Collision's deductible in full. It counts only at ${F}%.`],["dfull","full","own",`You cut DC-PD's deductible in full. It counts only at ${N}%.`],
   ["bothfull","full","full",`You cut both deductibles in full. ${rule}`],["bothnone","none","none",`You cut no deductible. ${rule}`],
   ["conly","none","full",`You cut only Collision's deductible, in full. ${rule}`],["donly","full","none",`You cut only DC-PD's deductible, in full. ${rule}`],
   ["cnone","own","none",`You left out Collision's deductible. It counts at ${F}%.`],["dnone","none","own",`You left out DC-PD's deductible. It counts at ${N}%.`],
   ["swapped","swap","swap",`You used each deductible at the other %. ${rule}`]].forEach(([k,a,b,line])=>{
    const dp=pct[a][0],cp=pct[b][1],dSame=r2(dd*dp/100)===r2(dd*N/100),cSame=noC||r2(cd*cp/100)===r2(cd*F/100);
    if((!dSame&&!(dP>0))||(!cSame&&!(cP>0)))return;   // a deductible changed on a part that is $0: not a reading
    if((a!=="own"&&dSame)||(b!=="own"&&cSame))return;   // a changed deductible that changes nothing: the line would be wrong
    const m=read(k,line,dp,cp,F);if(m)T.push(m)});
  if(mode==="t"&&F>0&&N>0)T.push(Object.assign(read("part",`You gave only what DC-PD pays. Collision pays the at-fault ${F}% too.`,N,F,F),
    {val:r2(dP-dd*N/100),you:[{s:expr(mul(D,N),[["−",dT(N)]],dP-dd*N/100)}],br:{a:F,b:100,amt:dP},pcs:{d:{you:r2(dd*N/100),ok:r2(dd*N/100)},c:{you:null,ok:r2(cd*F/100)}}}));
  if(mode==="y"&&N>0)T.push(Object.assign(read("swap",`You gave what DC-PD pays, not what is left to pay.`,N,F,F),
    {val:r2(dP-dd*N/100),you:[{s:expr(mul(D,N),[["−",dT(N)]],dP-dd*N/100)}],br:{a:F,b:100,amt:dP},pcs:{d:{you:null,ok:r2(dd*N/100)},c:noC?null:{you:null,ok:r2(cd*F/100)}}}));
  if(mode==="dc"&&!noC&&dd!==cd){   // each coverage cut with the other's deductible
    if(cP>0){const m=read("dedx",`You cut DC-PD's ${money(dd)} deductible from Collision. Collision's is ${money(cd)}.`,N,F,F);for(const cp of [100,F]){const cc=r2(dd*cp/100);
      T.push(Object.assign({},m,{val:{d:m.val.d,c:r2(cP-cc)},you:[m.you[0],{l:"Collision",s:expr(mul(D,F),[["−",dd>0&&cp>0?mul(dd,cp):""]],cP-cc)}],pcs:{d:m.pcs.d,c:{you:cc,ok:r2(cd*F/100)}}}))}}
    if(dP>0){const m=read("dedx",`You cut Collision's ${money(cd)} deductible from DC-PD. DC-PD's is ${money(dd)}.`,N,F,F);for(const dp of [100,N]){const dc=r2(cd*dp/100);
      T.push(Object.assign({},m,{val:{d:r2(dP-dc),c:m.val.c},you:[{l:"DC-PD",s:expr(mul(D,N),[["−",cd>0&&dp>0?mul(cd,dp):""]],dP-dc)},m.you[1]],pcs:{d:{you:dc,ok:r2(dd*N/100)},c:m.pcs.c}}))}}}
  for(const g of [0,25,50,75,100]){if(g===F)continue;for(const own of [true,false]){const m=read("fault",`You used ${g}% at fault. Here it is ${F}%.`,own?100-g:0,own?g:0,g);if(m)T.push(m)}}
  const eq=(a,b)=>typeof a==="number"?near(a,b):near(a.d,b.d)&&near(a.c,b.c);
  const m=T.find(m=>eq(m.val,v)&&!eq(m.val,right));if(!m)return null;
  m.right=right;m.okSum=ok.you;return m}

// the right sum alone, for a step that is only a line
function rightOf(c,mode){const F=c.f,N=100-F,D=c.bill,dd=c.dc,co=c.co,noC=co==="none",dn=typeof dd==="number",cd=typeof co==="number"?co:0;
  const dT=dn&&dd>0&&N>0?mul(dd,N):"",cT=cd>0&&F>0?mul(cd,F):"",dv=r2(D*N/100-(dn?dd*N/100:0)),cv=r2(D*F/100-cd*F/100);
  if(mode==="d")return dn?[{s:expr(mul(D,N),[["−",dT]],dv)}]:null;
  if(mode==="c")return typeof co==="number"?[{s:expr(mul(D,F),[["−",cT]],cv)}]:null;
  if(mode==="y")return dn&&(noC||typeof co==="number")?[{s:expr(dT,[["+",noC?mul(D,F):cT]],r2((dn?dd*N/100:0)+(noC?D*F/100:cd*F/100)))}]:null;
  if(!(dn||N===0)||typeof co!=="number")return null;
  if(mode==="t")return [{s:expr(money(D),[["−",dT],["−",cT]],dv+cv)}];
  if(mode==="dc")return [{l:"DC-PD",s:expr(mul(D,N),[["−",dT]],dv)},{l:"Collision",s:expr(mul(D,F),[["−",cT]],cv)}];
  return null}
function slipOf(c,q,pick){if(!c||!q||!q.o||pick==null||pick===q.a||q.o[pick]==null)return null;
  const opt=q.o[pick],key=q.o[q.a],h=q.ml&&q.ml[opt],hand=h==null?null:typeof h==="string"?{l:h}:h,K=amts(key),V=amts(opt);
  const pk=pairOf(key),pv=pairOf(opt),mode=pk?"dc":c.ask;let m=null;
  const same=bare(opt)===bare(key)&&V.length===1&&K.length===1;
  if(mode==="d"||mode==="c"){if(hand&&hand.cut!=null&&V.length===1){m=oneOf(c,mode,V[0],hand.cut);if(m&&!near(m.val,V[0]))m=null}else if(same)m=oneOf(c,mode,V[0])}
  else if(mode==="t"||mode==="y"){if(same)m=twoOf(c,mode,V[0])}
  else if(mode==="dc"&&pv)m=twoOf(c,"dc",pv);
  if(m){if(hand)m.line=hand.l,m.hand=true;return m.line?m:null}
  if(!hand)return null;
  // a line from the data with no sum that matches: the line, and the right sum on a tap
  return {k:"line",line:hand.l,hand:true,ask:mode,F:c.f,D:c.bill,okSum:rightOf(c,mode)}}

const MCSS=`.dxm{--xbg:#0f1a1f;--xcard:#16252b;--xline:#24383f;--xtext:#e8f1f0;--xmuted:#9db3b1;--xd:#5fc6b5;--xc:#f2b866;--xred:#ff7b6b;
 box-sizing:border-box;max-width:460px;margin:0 auto 12px;padding:12px 14px 10px;background:var(--xbg);color:var(--xtext);border-radius:14px;border:2px solid rgba(255,123,107,.55);
 font:16px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;text-align:left;-webkit-tap-highlight-color:transparent;font-variant-numeric:tabular-nums;cursor:pointer;user-select:none;-webkit-user-select:none}
.dxm *{box-sizing:border-box} .dxm:focus{outline:none} .dxm:focus-visible{box-shadow:0 0 0 3px rgba(255,123,107,.6)}
.dxmh{font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--xred);margin:0 0 3px}
.dxm .dxml{margin:0 0 8px;font-size:18px;line-height:1.3;font-weight:800;color:var(--xtext)}
.dxmpic{position:relative;padding-top:38px} .dxm.nomark .dxmpic{padding-top:4px}
.dxmbar{position:relative;display:flex;height:34px}
.dxmsg{position:relative;height:100%;min-width:0} .dxmsg.c{--s:var(--xc)} .dxmsg.d{--s:var(--xd)} .dxmsg.dim{opacity:.28}
.dxmsg .keep{position:absolute;left:0;top:0;bottom:0;background:var(--s)} .dxmsg.c .keep{border-radius:8px 0 0 8px} .dxmsg.d .keep{border-left:2px solid var(--xbg)}
.dxmsg.d.all .keep{border-left:0;border-radius:8px 0 0 8px} .dxmsg.d.nohole .keep,.dxmsg.c.all.nohole .keep{border-top-right-radius:8px;border-bottom-right-radius:8px}
.dxmsg.none .keep{background:repeating-linear-gradient(135deg,rgba(255,123,107,.35) 0 6px,transparent 6px 12px);border:2px dashed var(--xred)}
.dxmsg .hole{position:absolute;right:0;top:0;bottom:0;border:2px dashed var(--xred);border-left:0} .dxmsg.d .hole,.dxmsg.c.all .hole{border-radius:0 8px 8px 0}
.dxmbr{position:absolute;bottom:calc(100% + 4px);height:14px;border:2px solid var(--xred);border-bottom:0;border-radius:4px 4px 0 0}
.dxmbr b,.dxmmk b{position:absolute;bottom:100%;white-space:nowrap;font-size:14px;font-weight:800;color:var(--xred);line-height:1.1;margin-bottom:2px}
.dxmmk{position:absolute;top:-16px;bottom:0;width:0;border-left:3px dashed var(--xred);z-index:1}
.dxmpcs{position:relative;height:64px;margin-top:6px}
.dxmgr{position:absolute;top:0;display:flex;gap:10px;align-items:flex-start}
.dxmpc{display:flex;flex-direction:column;align-items:flex-end;font-size:14px;line-height:1.15;font-weight:800;white-space:nowrap;text-align:right}
.dxmpc i{display:block;height:20px;border-radius:3px;margin-bottom:5px}
.dxmpc.ok i{background:var(--xred)} .dxmpc.ok{color:var(--xred)}
.dxmpc.you i{background:repeating-linear-gradient(135deg,var(--xred) 0 4px,rgba(255,123,107,.25) 4px 8px);outline:2px solid #fff;outline-offset:-2px} .dxmpc.you{color:#fff}
.dxmpc i.empty{background:none;outline:2px dashed #fff;outline-offset:-2px}
.dxmpc span{font-weight:600;color:var(--xmuted)}
.dxm.go .dxmpc.ok i{animation:dxmdrop .6s .25s ease-in both} .dxm.go .dxmpc.you i{animation:dxmdrop .6s .75s ease-in both}
.dxm.go .dxmpc.ok b,.dxm.go .dxmpc.ok span{animation:dxmlate .5s .55s linear both} .dxm.go .dxmpc.you b,.dxm.go .dxmpc.you span{animation:dxmlate .5s 1.05s linear both}
.dxm.go .hole{animation:dxmlate .3s .25s linear both} .dxm.go .dxmbr,.dxm.go .dxmmk{animation:dxmlate .4s 1.2s linear both}
@keyframes dxmdrop{0%{transform:translateY(-46px);opacity:0}25%{opacity:1}100%{transform:none;opacity:1}}
@keyframes dxmlate{0%{opacity:0}100%{opacity:1}}
.dxmsum{margin:4px 0 0;min-height:24px;font-size:14px;line-height:1.4;color:var(--xmuted);text-align:center}
.dxm.open .dxmsum{text-align:left;color:var(--xtext);font-size:15px;font-weight:700;background:var(--xcard);border-radius:10px;padding:8px 10px}
.dxmsum .r{display:grid;grid-template-columns:3.6em 1fr;gap:6px} .dxmsum .r+.r{margin-top:4px} .dxmsum .r>b{font-weight:800} .dxmsum .r.you>b{color:#fff} .dxmsum .r.ok>b{color:var(--xd)}
.dxmsum .r em{font-style:normal;color:var(--xmuted);font-weight:600}
.dxm.line .dxml{margin-bottom:4px} .dxm .nb{white-space:nowrap}
@media (prefers-reduced-motion:reduce){.dxm *{animation:none !important}}`;
let mstyled=false;
function slipEl(m){if(!m)return null;if(!mstyled){mstyled=true;const s=document.createElement("style");s.textContent=MCSS;document.head.appendChild(s)}
  const root=document.createElement("div");root.className="dxm";root.dataset.slip=m.k;root.dataset.noread="";root.dataset.noabbr="";root.dataset.nogloss="";
  root.setAttribute("role","button");root.tabIndex=0;root.setAttribute("aria-expanded","false");
  const F=m.F,N=100-F,pic=m.k!=="line";
  root.innerHTML=`<div class="dxmh">Your answer</div><p class="dxml"></p>`+(pic?`<div class="dxmpic"><div class="dxmbar"><div class="dxmsg c"><i class="keep"></i><i class="hole"></i></div><div class="dxmsg d"><i class="keep"></i><i class="hole"></i></div></div><div class="dxmpcs"></div></div>`:"")+`<div class="dxmsum" role="status"></div>`;
  const nb=t=>esc(t).replace(/DC-PD/g,"<span class=\"nb\">DC-PD</span>");root.querySelector(".dxml").innerHTML=nb(m.line);if(!pic)root.classList.add("line");
  const sumEl=root.querySelector(".dxmsum"),row=(cls,name,list)=>(list||[]).map((x,i)=>`<div class="r ${cls}"><b>${i?"":name}</b><span>${x.l?`<em>${nb(x.l)}:</em> `:""}${esc(x.s).replace(/; /g,";<br> ")}</span></div>`).join("");
  let open=false;const show=()=>{root.classList.toggle("open",open);root.setAttribute("aria-expanded",String(open));
    if(!open){sumEl.textContent=m.okSum?(pic?"Tap for the sums.":"Tap for the right sum."):"";return}
    sumEl.innerHTML=(pic?row("you","You",m.you):"")+row("ok","Right",m.okSum)};
  if(m.okSum||pic){root.addEventListener("click",e=>{e.stopPropagation();open=!open;show()});
    root.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();open=!open;show()}})}
  else root.removeAttribute("role"),root.removeAttribute("tabindex"),root.removeAttribute("aria-expanded"),root.style.cursor="default";
  show();
  if(pic){const bar=root.querySelector(".dxmbar"),pcs=root.querySelector(".dxmpcs"),seg={c:root.querySelector(".dxmsg.c"),d:root.querySelector(".dxmsg.d")},span={c:[0,F],d:[F,100]};
    const asked=m.ask==="d"||m.ask==="c"?[m.ask]:["c","d"];
    seg.c.style.width=F+"%";seg.d.style.width=N+"%";seg.d.classList.toggle("all",F===0);seg.c.classList.toggle("all",F===100);
    ["c","d"].forEach(s=>{if(!asked.includes(s))seg[s].classList.add("dim")});if(m.ask==="y"&&!m.pcs.c)seg.c.classList.add("none");
    const top=bar;let mark=false;
    if(m.br){const b=document.createElement("div");b.className="dxmbr";b.style.left=m.br.a+"%";b.style.width=(m.br.b-m.br.a)+"%";b.innerHTML=`<b>You: ${money(m.br.amt)}</b>`;top.appendChild(b);mark=true}
    else if(m.g!=null){const k=document.createElement("div");k.className="dxmmk";k.style.left=`calc(${m.g}% - 1px)`;k.innerHTML=`<b>You: ${m.g}% at fault</b>`;top.appendChild(k);mark=true}
    if(!mark)root.classList.add("nomark");
    const groups=[];["c","d"].forEach(s=>{const pc=m.pcs&&m.pcs[s];if(!pc||!asked.includes(s)||span[s][1]===span[s][0])return;   /* no pieces under a part that is $0 */const items=[];
      if(pc.you!=null&&!near(pc.you,pc.ok))items.push(["you","You",pc.you]);if(items.length||pc.ok>0)items.push(["ok",NAME[s],pc.ok]);if(!items.length)return;
      const g=document.createElement("div");g.className="dxmgr";g.dataset.s=s;g.innerHTML=items.map(([cls,name,v])=>`<div class="dxmpc ${cls}" data-v="${v}"><i${v>0?"":` class="empty"`}></i><b>${v>0?"−"+money(v):"$0"}</b><span>${name}</span></div>`).join("");
      pcs.appendChild(g);groups.push(g)});
    if(!groups.length)pcs.style.height="0";
    const lay=()=>{const bw=bar.clientWidth;if(!bw)return;let big=0;groups.forEach(g=>g.querySelectorAll(".dxmpc").forEach(p=>big=Math.max(big,+p.dataset.v)));
      const unit=big>0?Math.min(bw*.3,110)/big:0,px=v=>v>0?Math.max(7,v*unit):12;
      ["c","d"].forEach(s=>{const pc=m.pcs&&m.pcs[s],sw=bw*(span[s][1]-span[s][0])/100,hw=pc&&asked.includes(s)&&pc.ok>0?Math.min(px(pc.ok),sw*.85):0;
        seg[s].querySelector(".hole").style.width=hw+"px";seg[s].querySelector(".hole").style.display=hw?"":"none";seg[s].querySelector(".keep").style.width=Math.max(0,sw-hw)+"px";seg[s].classList.toggle("nohole",!hw)});
      groups.forEach(g=>{g.querySelectorAll(".dxmpc").forEach(p=>p.querySelector("i").style.width=px(+p.dataset.v)+"px");g.style.left="0px"});
      const pos=groups.map(g=>{const w=g.offsetWidth,end=bw*span[g.dataset.s][1]/100;return {g,w,l:Math.min(bw-w,end-w)}});
      for(let k=1;k<pos.length;k++)if(pos[k-1].l+pos[k-1].w+10>pos[k].l)pos[k-1].l=pos[k].l-10-pos[k-1].w;
      for(let k=0;k<pos.length;k++){if(pos[k].l<0)pos[k].l=0;if(k&&pos[k].l<pos[k-1].l+pos[k-1].w+10)pos[k].l=pos[k-1].l+pos[k-1].w+10}
      pos.forEach(o=>o.g.style.left=o.l+"px");
      root.querySelectorAll(".dxmbr b,.dxmmk b").forEach(b=>{b.style.left="0px";const host=b.parentNode,hl=host.offsetLeft,hw=host.offsetWidth,w=b.offsetWidth;
        let l=hw/2-w/2;if(hl+l<0)l=-hl;if(hl+l+w>bw)l=bw-hl-w;b.style.left=l+"px"})};
    requestAnimationFrame(()=>{if(!root.isConnected)return;lay();
      if(window.ResizeObserver){let w=-1;new ResizeObserver(()=>{const n=bar.clientWidth;if(n!==w){w=n;lay()}}).observe(bar)}
      if(!window.IntersectionObserver){root.classList.add("go");return}
      const io=new IntersectionObserver(es=>{if(es.some(en=>en.isIntersecting)){io.disconnect();root.classList.add("go")}},{threshold:.5});io.observe(root)})}
  root.SLIP=m;return root}
// the page's one call: the step for this question's picked option, or null
function slip(q,pick,c){c=c||ofQ(q);return slipEl(slipOf(c,q,pick))}
window.DCPD={el,forQ,ofQ,calc,money,slip,slipOf};
})();
