/* Step pictures (task 179): one idea per step, a numbered plain-words caption above each step's picture.
   Task 261: one idea = one screen. Every step is on the screen together and they light up in turn by themselves once the picture
   is in view (future steps faded, past steps stay), the answer last and big; "Play again" runs it once more. No "Step x of n", no Back / Next.
   Shapes are HTML boxes (labels inside, 14 px+, bars 46 px tall), full column width. Two party colours (A purple, B amber; coral only for a wrong pick),
   grey for the pot. CSS transitions only; with reduced motion every step shows at once.
   Used by pics.js (typed pictures) and for step data written per question: {steps:[{cap,parts:[{label,value,who}]}],answer,wrongWhy}. */
(function(){
"use strict";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const css=`.sp{margin:12px 0 0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;font:500 15px/1.4 var(--body,system-ui,sans-serif);color:var(--ink)}
.sp .sphd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.sp .spt{font-weight:700;margin-right:auto}
.sp .spb{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:9px;padding:8px 14px;min-height:44px;font:600 15px var(--body,system-ui,sans-serif);cursor:pointer}
.sp .sps{transition:opacity .35s ease;margin:0 0 14px}
.sp .sps.fut{opacity:.18}
.sp .spc{margin:0 0 6px;font-weight:600}
.sp .sps.cur .spc{color:var(--accent)}
.sp .sprow{display:flex;width:100%;gap:3px;min-height:46px}
.sp .spx{display:flex;align-items:center;justify-content:center;text-align:center;min-height:46px;border-radius:7px;padding:2px 4px;font:700 14px/1.2 var(--body,system-ui,sans-serif);overflow:hidden;overflow-wrap:anywhere;word-break:normal;-webkit-hyphens:auto;hyphens:auto;box-sizing:border-box;transition:background-color .35s ease}
.sp .wa{background:#7a5bd0;color:#fff} .sp .wb{background:#e06c52;color:#fff} .sp .whoB{background:var(--warn);color:var(--paper)} .sp .wp{background:color-mix(in srgb,var(--muted) 30%,transparent);color:var(--ink)}
.sp .wn{background:transparent;color:var(--ink);border:2px dashed color-mix(in srgb,var(--muted) 70%,transparent)}
.sp .spk{font-size:14px;color:var(--muted);margin:4px 0 0}
.sp .spout{border:1.5px solid color-mix(in srgb,var(--muted) 60%,transparent);border-radius:9px;padding:2px} .sp .wn0{background:transparent;border:0}
.sp .spleg{display:flex;flex-wrap:wrap;gap:3px 14px;margin:4px 0 2px;font:700 14px/1.3 var(--body,system-ui,sans-serif);color:var(--ink)} .sp .spsw{display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:6px;vertical-align:-2px;box-sizing:border-box}
.sp .spbr{margin:0 0 8px} .sp .spbl{margin:0 0 3px;font:700 14px/1.25 var(--body,system-ui,sans-serif);color:var(--ink)}
.sp .spbt{height:20px;border-radius:6px;border:1.5px solid color-mix(in srgb,var(--muted) 60%,transparent);overflow:hidden} .sp .spbf{height:100%;min-width:0}
.sp .spm{margin:-2px 0 6px} .sp .spm>summary{display:inline-block;list-style:none;cursor:pointer;font:700 14px/1.2 var(--body,system-ui,sans-serif);color:var(--accent);padding:9px 14px 9px 0;-webkit-tap-highlight-color:transparent}
.sp .spm>summary::-webkit-details-marker{display:none} .sp .spm>summary::before{content:"▸ "} .sp .spm[open]>summary::before{content:"▾ "} .sp .spm>.spk{margin:0 0 4px}
.sp .spa{font:800 22px/1.3 var(--body,system-ui,sans-serif);margin:4px 0 0;transition:opacity .35s ease}
.sp .spa.fut{opacity:.18}
.sp .spw{color:var(--ink);font-size:14px;margin:8px 0 0;background:var(--xcard,var(--card));border-left:4px solid #e06c52;border-radius:10px;padding:8px 12px;line-height:1.4}
.sp .spsvg svg{width:100%;height:auto;display:block}
.sp .spsvg.spwk{box-shadow:0 0 0 3px #e06c52;border-radius:10px}
.sp .spf{font:700 13.5px var(--body,system-ui,sans-serif);fill:var(--ink)} .sp .spsvg svg{max-width:420px}
.sp .spok{display:flex;flex-direction:column;gap:2px;margin:10px 0 0;padding:12px 14px;border-radius:10px;background:#2e8b57;color:#fff}
.sp .spok b{font:800 20px/1.25 var(--body,system-ui,sans-serif)} .sp .spok span{font-size:14px;opacity:.95}
.sp .spcl2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 0}
.sp .spo{border:1px solid var(--line);border-radius:10px;padding:8px}
.sp .spo.this{border:2px solid var(--accent)}
.sp .spot{margin:0 0 6px;font-weight:700;font-size:14px}
.sp .sptag{display:inline-block;margin-left:4px;padding:0 6px;border-radius:6px;background:var(--accent);color:#fff;font-size:12px;font-weight:700}
.sp .spo .sprow,.sp .spo .spx{min-height:30px}
.sp .sps.cur .spshort .spx.whoB,.sp.all .spshort .spx.whoB{animation:spown 1.6s ease .4s both}
@keyframes spown{from{background:#7a5bd0}to{background:var(--warn)}}
@media (prefers-reduced-motion:reduce){.sp .spshort .spx.whoB{animation:none}}
.sp.all .sps,.sp.all .spa{opacity:1}
.sp .spdom{position:relative;display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 12px;border-radius:9px;background:color-mix(in srgb,var(--muted) 18%,var(--card));border:2px solid var(--line);font:700 15px/1.25 var(--body,system-ui,sans-serif);color:var(--ink)}
.sp .spdom svg{width:28px;height:28px;flex:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.sp .spdom .spnum{flex:none;width:22px;height:22px;border-radius:50%;background:var(--ink);color:var(--paper);font-size:12px;display:inline-flex;align-items:center;justify-content:center}
.sp .spdom.first{background:#f5b335;border-color:#c98a10;color:#2b1d00;margin-top:12px} .sp .spdom.first .spnum{background:#2b1d00;color:#f5b335}
.sp .spdom.dim{opacity:.55} .sp .spbadge{position:absolute;top:-11px;left:10px;background:#2b1d00;color:#f5b335;font:800 11px/1 var(--body,system-ui,sans-serif);letter-spacing:.04em;padding:4px 7px;border-radius:5px}
.sp .spchain.row{display:flex;flex-direction:column;gap:6px} .sp .spt{font-weight:800}
@media (prefers-reduced-motion:reduce){.sp .sps,.sp .spa,.sp .spx{transition:none}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const gcd=(a,b)=>b?gcd(b,a%b):a;
/* ---------- shapes ---------- */
const W={a:"wa",b:"whoB",x:"wb",pot:"wp",none:"wn"};   // b: the second party (amber); x: a wrong pick (coral, task 374g)
// a row of boxes, each as wide as its value (min 14% so a label fits); parts: [{label, v, who}]
/* task 408: every part is exactly its share of the total wide (no minimum width). A label that would not fit in its own part moves to a legend
   under the bar, with the part's colour; an unlabelled empty rest is the open end of an outlined track, not a dashed box. o.min is ignored. */
function bar(parts,o={}){const tot=o.total||parts.reduce((s,p)=>s+(+p.v||0),0)||1,sh=p=>Math.max(0,(+p.v||0)/tot),lab=parts.filter(p=>p.label);
  const fit=p=>sh(p)>=Math.min(.9,.03+String(p.label).length*.024),leg=lab.filter(p=>!fit(p)),out=parts.some(p=>!p.label&&p.who==="none");
  return `<div class="sprow${out?" spout":""}" data-tot="${tot}">${parts.filter(p=>sh(p)>0).map(p=>`<div class="spx ${!p.label&&p.who==="none"?"wn0":W[p.who]||"wp"}" data-v="${+p.v||0}" style="flex:${sh(p).toFixed(4)} 1 0;min-width:0">${p.label&&fit(p)?esc(p.label):""}</div>`).join("")}</div>`+
    (leg.length?`<p class="spleg">${leg.map(p=>`<span><i class="spsw ${W[p.who]||"wp"}"></i>${esc(p.label)}</span>`).join("")}</p>`:"")}
// n equal pieces; who(k) gives each piece's colour, label(k) its text
const kfmt=t=>{const m=/^\$([\d,]+)$/.exec(t);if(!m)return t;const v=+m[1].replace(/,/g,"");return v>=1e6?"$"+(+(v/1e6).toFixed(2))+"M":v>=1e4?"$"+(+(v/1e3).toFixed(1))+"k":t};
function pieces(n,who,label){let s="";for(let k=0;k<n;k++){let t=label?String(label(k)):"";if(n>=5)t=kfmt(t);s+=`<div class="spx ${W[who(k)]||"wp"}" style="flex:1 1 0;min-width:0">${esc(t)}</div>`}return `<div class="sprow">${s}</div>`}
const note=s=>`<p class="spk">${esc(s)}</p>`;
/* task 317: few words on a picture. A step caption is at most CAPMAX words. A longer line shows a short form: the step's own `short`, else the line
   without its closing cite, else its leading whole sentences, else its leading clauses. The full checked line is kept, word for word, under a
   "Details" tap right below the caption. capFit returns [caption, full line or ""]. */
const CAPMAX=35,capWords=s=>String(s||"").trim().split(/\s+/).filter(Boolean).length;
function capFit(full,short){full=String(full||"").trim();
  short=String(short||"").trim();if(short&&short!==full&&capWords(short)<=CAPMAX)return [short,full];
  if(capWords(full)<=CAPMAX)return [full,""];
  const m=/^(.*\S)\s+\(((?:[^()]|\([^()]*\))*)\)$/.exec(full);   // a closing "(cite)"
  if(m&&/\d/.test(m[2])&&/\b(?:s|ss|para|paras|Reg|No)\.|\b(?:OAP|SABS|Act|By-Law|Condition)\b/.test(m[2])&&capWords(m[1])<=CAPMAX)return [m[1],full];
  const lead=(re,tail)=>{const ps=full.split(re);let out="";for(let k=0;k<ps.length;k+=2){const nx=out+ps[k]+(ps[k+1]||"");if(capWords(nx)>CAPMAX)break;out=nx}
    out=out.trim();return out&&out.length<full.length?(tail?out.replace(/[;:,]$/,"")+tail:out):""};
  return [lead(/([.!?][”")]*\s+)(?=[A-Z“"$])/,"")||lead(/([;:,]\s+)/,"…")||full.split(/\s+/).slice(0,CAPMAX).join(" ")+"…",full]}
const capMore=m=>m?`<details class="spm"><summary>Details</summary><p class="spk">${esc(m)}</p></details>`:"";
// sets a step's caption in place (a tap that swaps the line): pre is its number, such as "2. "
function setCap(sps,pre,full,short){const [c,m]=capFit(full,short),p=sps.querySelector(".spc"),d=sps.querySelector(".spm");if(!p)return;
  p.textContent=pre+c;if(d)d.remove();if(m)p.insertAdjacentHTML("afterend",capMore(m))}

/* ---------- the player ---------- */
// one screen that plays itself (task 261): show(k, anim) draws state k (steps 0..k lit, the rest faded). Starts when a fifth of it is in view;
// "Play again" restarts; STEP.go(k) shows state k at once (stops the play), STEP.play() runs it again. Reduced motion: the last state, no play.
const STEPMS=2200;
/* task 416: "Play again", a tap on the title, or selecting the title plays the steps WITH the voice of Read to me: each step's caption is
   read as it appears and the next step waits for the line to end (a short pause, never under 1.2 s a step). A tap on a step while it plays
   jumps there and reads it. ⏹ on the bar, STEP.go or leaving the tab stops it. No voice on this device: it animates as before.
   Reduced motion: the steps stay as they are and only the captions are read. The picture's first play when it comes into view stays silent. */
const VOICE=()=>window.riboVoice&&riboVoice.keep?riboVoice:null;
function player(el,n,show,ms){const again=el.querySelector('[data-sp="again"]');let cur=n-1,t=0,seen=false,vt=0,vAt=0;
  const who={stop:()=>{vt++;clearTimeout(t);el.classList.remove("voiced","playing")},again:()=>{}};
  const set=(k,anim)=>{cur=k;el.dataset.step=k+1;show(k,anim)},stop=()=>{clearTimeout(t);t=0;vt++;el.classList.remove("playing","voiced");const V=VOICE();if(V)V.hush(who)};
  const end=()=>{stop();el.classList.add("done")};
  function play(){stop();seen=true;el.classList.remove("done");el.classList.add("playing");set(0,true);if(n<2)return end();
    const tick=k=>{t=setTimeout(()=>{set(k,true);if(k<n-1)tick(k+1);else end()},(ms&&ms[k-1])||STEPMS)};tick(1)}
  const caps=()=>[...el.querySelectorAll(".sps .spc")],line=c=>c?(c.innerText||c.textContent).replace(/\s+/g," ").trim():"";
  function voice(from){const V=VOICE(),still=el.classList.contains("all");if(!V||(V.can&&!V.can())){if(!still)play();return}
    if(from==null){if(el.classList.contains("voiced")&&Date.now()-vAt<900)return;from=0}   // a title tap and its selection are one request
    stop();seen=true;vAt=Date.now();const tok=vt;el.classList.remove("done");el.classList.add("playing","voiced");
    const at=k=>{if(tok!==vt)return;let txt;if(still)txt=line(caps()[k]);else{set(k,true);txt=line(el.querySelector(".sps.cur .spc")||caps()[k])}
      let went=false;const t0=Date.now(),nxt=()=>{if(tok!==vt||went)return;went=true;clearTimeout(cap);if(k>=n-1){end();if(still)el.classList.add("all");return}t=setTimeout(()=>at(k+1),Math.max(450,1200-(Date.now()-t0)))};
      const cap=setTimeout(nxt,15000);   // a line that never ends (a stuck voice) cannot hold the picture
      if(!txt||!V.keep(who,txt,nxt))t=setTimeout(nxt,(ms&&ms[k])||STEPMS)};
    at(from)}
  if(again)again.onclick=()=>voice();
  const tt=el.querySelector(".sphd .spt");if(tt)tt.addEventListener("click",()=>{if(String(getSelection&&getSelection()||"").trim()&&!el.classList.contains("voiced"))return;voice()});   // a drag-select is handled on selectionchange
  el.addEventListener("click",e=>{if(!el.classList.contains("voiced")||e.target.closest("button,a,summary,details,.sphd"))return;
    const ss=[...el.querySelectorAll(".sps")],i=ss.indexOf(e.target.closest(".sps"));if(i>=0&&ss.length===n)voice(i)});
  if(RM()||n<2){el.classList.add("all","done");if(again)again.hidden=true;set(n-1,false)}
  else{set(0,false);
    if(window.IntersectionObserver){const io=new IntersectionObserver(es=>{if(!seen&&es.some(e=>e.isIntersecting)){io.disconnect();play()}},{threshold:.2});io.observe(el)}else play()}
  el.STEP={go:k=>{stop();seen=true;set(Math.max(0,Math.min(n-1,k)),false);el.classList.toggle("done",cur===n-1)},play,voice,n,cur:()=>cur};
  return el}
// task 416: selecting a picture's title plays it with the voice (the side panel leaves a title selection alone)
{let st=0;document.addEventListener("selectionchange",()=>{clearTimeout(st);st=setTimeout(()=>{const s=getSelection&&getSelection();if(!s||s.isCollapsed||!s.rangeCount)return;
  const n=s.anchorNode,e=n&&(n.nodeType===1?n:n.parentElement),tt=e&&e.closest(".sp .sphd .spt"),sp=tt&&tt.closest(".sp");if(sp&&sp.STEP&&sp.STEP.voice&&String(s).trim())sp.STEP.voice()},350)})}
// task 416: a tap that changes a picture's line reads only that line (Read to me's voice and speed)
const sayLine=t=>{const V=VOICE();return V&&V.line?V.line(t):false};
// task 458: in a caption with more than one sum, each sum starts its own line
const sumLines=h=>h.replace(/(= \$[\d,]+(?:\.\d+)?)\. (?=[A-Z])/g,"$1.<br> ");
// spec: {title, steps:[{cap, short, html}], answer, why}; returns an element. A cap over CAPMAX words shows `short` (or a fitted form) and opens in full under "Details"
function render(spec){const el=document.createElement("div");el.className="sp";el.setAttribute("data-noabbr","");
  const n=spec.steps.length;
  el.innerHTML=`<div class="sphd"><span class="spt">${esc(spec.title||"Step by step")}</span>`+
    `${n>1?'<button type="button" class="spb" data-sp="again">Play again</button>':""}</div>`+
    spec.steps.map((s,k)=>{const [c,m]=capFit(s.cap,s.short);return `<div class="sps"><p class="spc">${k+1}. ${sumLines(esc(c))}</p>${capMore(m)}${s.html||""}</div>`}).join("")+
    (spec.answer?`<p class="spa">${esc(spec.answer)}</p>`:"")+(spec.why?`<p class="spw">${esc(spec.why)}</p>`:"");
  const ss=[...el.querySelectorAll(".sps")],ans=el.querySelector(".spa"),why=el.querySelector(".spw");
  return player(el,n,cur=>{ss.forEach((s,k)=>{s.classList.toggle("cur",k===cur);s.classList.toggle("fut",k>cur)});
    const last=cur===n-1;if(ans)ans.classList.toggle("fut",!last);if(why)why.classList.toggle("fut",!last)},spec.ms)}

/* step data written per question: {steps:[{cap,parts:[{label,value,who}]}],answer,wrongWhy:{optionText:line}}
   who: insurer or A = purple, client or B = amber, pot = grey. A step whose caption shows % and no $ has its values in percent:
   a share that splits into 10 or fewer equal pieces is drawn as pieces (25% = 1 of 4 boxes); other values as bars, each part its own bar. */
const ROLE={insurer:"a",A:"a",client:"b",B:"b",pot:"pot"};
const money=v=>"$"+Math.round(v).toLocaleString("en-CA");
function partsHtml(st){const ps=(st.parts||[]).filter(p=>p&&isFinite(+p.value));if(!ps.length)return "";
  const pct=/%/.test(st.cap)&&!/\$/.test(st.cap)&&ps.every(p=>+p.value>=0&&+p.value<=100),val=v=>pct?`${+v}%`:/\$/.test(st.cap)||Math.abs(v)>=100?money(v):String(+v);
  /* task 408: a fault or share part (0–100) in a money step is a percent of the step's largest amount: "At fault: 100% = $7,000", never "$100";
     its bar is that many dollars wide. Each part is its label, then a track as wide as the largest amount, filled exactly to its share
     (no minimum width, no dashed box), so $0 is an empty track. */
  const isPc=p=>!pct&&/\bfault\b|\bshare\b|percent|%/i.test(p.label)&&+p.value>=0&&+p.value<=100&&ps.some(o=>o!==p&&Math.abs(+o.value)>100),
    base=Math.max(...ps.filter(p=>!isPc(p)).map(p=>Math.abs(+p.value)),0);
  const amt=p=>isPc(p)?base*(+p.value)/100:Math.abs(+p.value),mx=Math.max(...ps.map(amt))||1;
  return ps.map(p=>{const v=+p.value,who=ROLE[p.who]||"pot",lab=isPc(p)?`${p.label}: ${+v}% = ${money(amt(p))}`:`${p.label}: ${val(v)}`;
    if(pct&&v>0&&v<100){const g=gcd(Math.round(v),100),den=100/g,num=Math.round(v)/g;
      if(Number.isInteger(v)&&den<=10)return `<p class="spk" style="margin:6px 0 2px">${esc(lab)} = ${num} of ${den} equal pieces</p>`+pieces(den,k=>k<num?who:"none",()=>"")}
    const sh=amt(p)/mx;
    return `<div class="spbr"><p class="spbl">${esc(lab)}</p><div class="spbt" data-share="${sh.toFixed(4)}"><div class="spbf ${W[who]||"wp"}" style="width:${(sh*100).toFixed(2)}%"></div></div></div>`}).join("")}
const tidy=s=>{s=String(s||"").trim();if(!s)return "";s=s.charAt(0).toUpperCase()+s.slice(1);return /[.!?]$/.test(s)?s:s+"."};
function fromData(d,pick){if(!d||!Array.isArray(d.steps)||!d.steps.length)return null;
  // task 408: a step whose parts were all drawn in the step before draws no bars again; its caption is the new thing
  const key=st=>(st.parts||[]).map(p=>p&&p.label+"="+(+p.value)),same=(st,pv)=>{const a=key(st),b=new Set(pv?key(pv):[]);return a.length>0&&a.every(x=>b.has(x))};
  const steps=d.steps.map((st,k)=>({cap:String(st.cap).replace(/^\s*\d+[.)]\s*/,""),html:k&&same(st,d.steps[k-1])?"":partsHtml(st)}));
  const w=pick!=null&&d.wrongWhy&&d.wrongWhy[pick];
  return render({title:"Step by step",steps,answer:d.answer?`Answer: ${d.answer}`:"",why:w?`Your pick, ${pick}: ${tidy(w)}`:null})}

/* ---------- typed pictures: pics.js parses the question's numbers (checked against the key), these tell the story ---------- */
const fmt=v=>"$"+Math.round(v).toLocaleString("en-CA");
const pc=v=>Math.round(v*100)+"%";
/* task 266: what the clause is, before step 1: the site's own lines only (think.js: the clause, insurance required; the course glossary's
   co-insurance line: its formula and its example), and both outcomes side by side, the question's own case marked; the short case's owner
   piece turns amber while the step is lit. Returns null if any of those lines is missing. */
function clauseStep(ok){const TT=(window.THINK&&THINK.terms)||{},cl=TT.coins,rq=TT.required;let line=null;
  try{TOPICS.forEach(d=>{if(d.d==="hab")d.groups.forEach(g=>g.items.forEach(it=>{if(!line&&it[1]==="Co-insurance")line=it[2]}))})}catch(e){}
  if(!cl||!rq||!line)return null;
  const sent=line.split(/(?<=\.)\s+/),formula=sent.find(x=>/^Payment = /.test(x)),ex=sent.find(x=>/ carried, .* required, .* loss: /.test(x));
  const m=ex&&/\$([\d,]+) carried, \$([\d,]+) required/.exec(ex);if(!formula||!m)return null;
  const c=+m[1].replace(/,/g,""),r=+m[2].replace(/,/g,""),g=gcd(c,r),n=c/g,den=r/g;if(!(den>1&&den<=10&&n<den))return null;
  const tag=`<span class="sptag">this question</span>`;
  return {cap:`What the clause is: ${cl[1]}`,html:`<p class="spk">${esc(rq[0])} = ${esc(rq[1])}. ${esc(formula)}</p><div class="spcl2">`+
    `<div class="spo${ok===true?" this":""}"><p class="spot">Carried at least the required${ok===true?tag:""}</p>${bar([{label:"",v:1,who:"a"}])}<p class="spk">No penalty: the whole loss is paid, never more than the limit.</p></div>`+
    `<div class="spo spshort${ok===false?" this":""}"><p class="spot">Carried less than the required${ok===false?tag:""}</p>${pieces(den,k=>k<n?"a":"b",()=>"")}<p class="spk">Example: ${esc(ex)} Purple: the insurer · amber: the owner.</p></div></div>`+
    `<p class="spk">Source: general principle (not in the exam book); formula sheet, co-insurance.</p>`}}
const T={
coins(d){const V=d.V,R=d.R,C=d.C,L=d.L,D=d.D,what=d.rebuild?"rebuild cost":"value",P=Math.round(d.p*100),st=[];
  const cs=clauseStep(d.need?null:d.C>=d.R-0.5),ms=cs?[6500]:undefined;if(cs)st.push(cs);
  st.push({cap:`The clause asks for ${P}% of the ${what}: ${fmt(V)} × ${P} ÷ 100 = ${fmt(R)}`,html:bar([{label:`${what}: ${fmt(V)}`,v:V,who:"pot"}])+bar([{label:`required ${fmt(R)}`,v:R,who:"a"},{label:"",v:V-R,who:"none"}],{total:V,min:0})});
  if(d.need)return {steps:st,ms,answer:`Least to carry: ${fmt(R)}`};
  const ok=C>=R-0.5;
  st.push({cap:ok?`Carried ${fmt(C)}: at least the ${fmt(R)} required, so no penalty`:`Carried ${fmt(C)}: short of the ${fmt(R)} required`,
    html:bar(ok?[{label:`carried ${fmt(C)}`,v:C,who:"a"}]:[{label:`carried ${fmt(C)}`,v:C,who:"a"},{label:`short ${fmt(R-C)}`,v:R-C,who:"none"}],{total:Math.max(R,C)})});
  if(d.full){st.push({cap:`So the loss is paid in full${D?`, less the ${fmt(D)} deductible`:""}: ${fmt(L)}${D?` − ${fmt(D)}`:""} = ${fmt(d.paid)}`,
      html:bar(D?[{label:`insurer ${fmt(d.paid)}`,v:d.paid,who:"a"},{label:`deductible ${fmt(D)}`,v:D,who:"b"}]:[{label:`insurer ${fmt(d.paid)}`,v:d.paid,who:"a"}])});
    return {steps:st,ms}}
  const g=gcd(Math.round(C),Math.round(R)),n=Math.round(C)/g,den=Math.round(R)/g,insurer=C/R*L;
  if(den<=12){st.push({cap:`${fmt(C)} ÷ ${fmt(R)} = ${n}/${den}: cut the ${fmt(L)} loss into ${den} equal pieces of ${fmt(L/den)}`,html:pieces(den,()=>"pot",()=>fmt(L/den))});
    st.push({cap:`The insurer pays ${n} piece${n>1?"s":""} = ${fmt(insurer)}; the owner pays the other ${den-n} = ${fmt(L-insurer)}`,html:pieces(den,k=>k<n?"a":"b",k=>fmt(L/den))+note("purple: the insurer · amber: the owner's penalty")})}
  else{st.push({cap:`The insurer pays ${fmt(C)} ÷ ${fmt(R)} = ${pc(C/R)} of the loss: ${pc(C/R)} × ${fmt(L)} = ${fmt(insurer)}`,html:bar([{label:`insurer ${fmt(insurer)}`,v:insurer,who:"a"},{label:`owner ${fmt(L-insurer)}`,v:L-insurer,who:"b"}])})}
  if(d.cap)st.push({cap:`But never more than the ${fmt(C)} limit: paid ${fmt(C)}`,html:bar([{label:`limit ${fmt(C)}`,v:C,who:"a"},{label:`owner ${fmt(L-C)}`,v:L-C,who:"b"}])});
  else if(D&&d.after)st.push({cap:`Then the ${fmt(D)} deductible comes off: ${fmt(insurer)} − ${fmt(D)} = ${fmt(d.paid)}`,html:bar([{label:`paid ${fmt(d.paid)}`,v:d.paid,who:"a"},{label:`deductible ${fmt(D)}`,v:D,who:"b"}])});
  else if(D)st.push({cap:`Here the ${fmt(D)} deductible comes off the loss first: paid ${fmt(d.paid)}`,html:bar([{label:`paid ${fmt(d.paid)}`,v:d.paid,who:"a"}])});
  return {steps:st,ms}},
share(d){const [A,B]=d.lim,g=gcd(A.v,B.v),nA=A.v/g,nB=B.v/g,n=nA+nB,st=[],sA=A.v/d.tot*d.base,sB=B.v/d.tot*d.base,small=n<=12;
  st.push({cap:`${d.mode==="loss"?"Add up both limits":"In a car you don't own: add up both limits"}: ${fmt(A.v)} + ${fmt(B.v)} = ${fmt(d.tot)}`,html:bar([{label:`${A.n} ${fmt(A.v)}`,v:A.v,who:"a"},{label:`${B.n} ${fmt(B.v)}`,v:B.v,who:"b"}])});
  if(small)st.push({cap:`Cut the total into ${n} equal pieces → ${A.n} owns ${nA} = ${nA}/${n}, ${B.n} owns ${nB} = ${nB}/${n}`,html:pieces(n,k=>k<nA?"a":"b",k=>k<nA?A.n:B.n)});
  else st.push({cap:`${A.n} has ${pc(A.v/d.tot)} of the total, ${B.n} has ${pc(B.v/d.tot)}`,html:bar([{label:`${A.n} ${pc(A.v/d.tot)}`,v:A.v,who:"a"},{label:`${B.n} ${pc(B.v/d.tot)}`,v:B.v,who:"b"}])});
  st.push({cap:d.mode==="loss"?`The ${fmt(d.base)} loss is split the same way${small?`: ${n} pieces of ${fmt(d.base/n)}`:""}`:`Only the HIGHEST limit is split: ${fmt(d.base)}${small?` cut into ${n} pieces of ${fmt(d.base/n)}`:""}`,
    html:small?pieces(n,()=>"pot",()=>fmt(d.base/n)):bar([{label:fmt(d.base),v:1,who:"pot"}])});
  st.push({cap:`${A.n} pays ${small?`${nA} piece${nA>1?"s":""} `:""}= ${fmt(sA)}, ${B.n} pays ${small?`${nB} piece${nB>1?"s":""} `:""}= ${fmt(sB)}`,
    html:small?pieces(n,k=>k<nA?"a":"b",k=>fmt(d.base/n)):bar([{label:`${A.n} ${fmt(sA)}`,v:sA,who:"a"},{label:`${B.n} ${fmt(sB)}`,v:sB,who:"b"}])});
  return {steps:st}},
fault(d){const sum3=(L,p,D,paid)=>`${fmt(L)} × ${p} ÷ 100 = ${fmt(L*p/100)}${D?`. Deductible: ${fmt(D)} × ${p} ÷ 100 = ${fmt(D*p/100)}. Paid: ${fmt(L*p/100)} − ${fmt(D*p/100)} = ${fmt(paid)}`:""}`;   // task 458: one simple calculation at a time
  const F=Math.round(d.f*100),N=100-F,L=d.L,st=[],dc=d.dcpd||0,co=d.col||0,you=L-dc-co;
  st.push({cap:`Split the ${fmt(L)} damage by fault: not your fault ${N}%, your fault ${F}%`,html:bar([{label:`not your fault ${N}% · ${fmt(L*N/100)}`,v:N,who:"a"},{label:`your fault ${F}% · ${fmt(L*F/100)}`,v:F,who:"b"}].filter(p=>p.v>0))+note("never more than the car's actual cash value")});
  if(d.Dd!=null&&N>0)st.push({cap:`DC-PD pays the ${N}% you didn't cause: ${sum3(L,N,d.Dd,d.dcpd)}`,
    html:bar([{label:`DC-PD ${fmt(d.dcpd)}`,v:d.dcpd,who:"a"}].concat(d.Dd?[{label:`ded. ${fmt(N/100*d.Dd)}`,v:N/100*d.Dd,who:"none"}]:[]),{total:L*N/100})+note("in Ontario · another insured car · not elected out")});
  if(F>0)st.push(d.Dc!=null?{cap:`Collision pays your ${F}%: ${sum3(L,F,d.Dc,d.col)}`,
      html:bar([{label:`Collision ${fmt(d.col)}`,v:d.col,who:"a"}].concat(d.Dc?[{label:`ded. ${fmt(F/100*d.Dc)}`,v:F/100*d.Dc,who:"none"}]:[]),{total:L*F/100})}
    :{cap:`No Collision cover: your ${F}% (${fmt(L*F/100)}) is not paid`,html:bar([{label:`you pay ${fmt(L*F/100)}`,v:1,who:"b"}])});
  if(you>0.5||(d.dcpd!=null&&d.col!=null))st.push({cap:`Paid ${fmt(dc+co)}${d.dcpd!=null&&d.col!=null&&F>0&&N>0?` (${fmt(dc)} + ${fmt(co)})`:""}; you pay ${fmt(you)}`,
    html:bar([{label:`paid ${fmt(dc+co)}`,v:dc+co,who:"a"},{label:`you ${fmt(you)}`,v:you,who:"b"}].filter(p=>p.v>0.5))});
  return {steps:st}},
equity(d){const rows=d.ded.concat([[`Floor for a ${d.corp?"corporation or partnership":"sole proprietor"}`,d.floor]]),mx=d.need;
  return {steps:[
    {cap:`The deductibles: ${d.ded.map(([l,v])=>`${l.replace(/ deductible$/,"")} ${fmt(v)}`).join(", ")}`,html:d.ded.map(([l,v])=>bar([{label:`${l} ${fmt(v)}`,v,who:"pot"},{label:"",v:mx-v,who:"none"}],{total:mx,min:0})).join("")},
    {cap:`The floor for a ${d.corp?"corporation or partnership":"sole proprietor"}: ${fmt(d.floor)}`,html:bar([{label:`floor ${fmt(d.floor)}`,v:d.floor,who:"pot"},{label:"",v:mx-d.floor,who:"none"}],{total:mx,min:0})},
    {cap:`Minimum equity is the biggest of these: ${fmt(mx)}`,html:rows.map(([l,v])=>bar([{label:`${l.replace(/ deductible$/,"")} ${fmt(v)}`,v,who:Math.abs(v-mx)<0.5?"a":"pot"},{label:"",v:mx-v,who:"none"}],{total:mx,min:0})).join("")}]}},
refund(d){const m=d.P/d.T;return {steps:[
  {cap:`${fmt(d.P)} for ${d.T} months = ${fmt(m)} a month`,html:pieces(d.T,()=>"pot",()=>"")},
  {cap:`${d.U} months were used: the insurer keeps ${d.U} × ${fmt(m)} = ${fmt(m*d.U)}`,html:pieces(d.T,k=>k<d.U?"b":"pot",()=>"")},
  {cap:`The insurer cancelled: the other ${d.T-d.U} months come back, pro rata: ${d.T-d.U} × ${fmt(m)} = ${fmt(d.r)}`,html:pieces(d.T,k=>k<d.U?"b":"a",()=>"")+note("amber: used · purple: refunded")}]}},
burden(){const box=(h,lines,who)=>`<div class="sprow"><div class="spx ${W[who]}" style="flex:1 1 0;flex-direction:column;align-items:flex-start;text-align:left;padding:10px">${lines.map((l,i)=>`<span${i?"":` style="font-size:15px"`}>${esc(l)}</span>`).join("")}</div></div>`;
  return {steps:[
    {cap:"Named perils: only the causes on a short list are covered",html:box(0,["Named perils","fire · wind · theft · …","The INSURED must prove a listed peril caused the loss."],"a")},
    {cap:"All risks: everything is covered except the exclusions",html:box(0,["All risks","everything, except the exclusions","The INSURER must prove an exclusion applies."],"b")},
    {cap:"A burst pipe: on named perils the client shows it was a listed peril (sudden escape of water); on all risks it is covered unless the insurer shows an exclusion applies",html:""}],
   answer:"The list is the client's job, the exclusions are the insurer's job."}},
fdr(d){const st=[{cap:`The rule: s. ${d.sk.s}, ${d.sk.t.charAt(0).toLowerCase()+d.sk.t.slice(1)}`,html:`<div class="spsvg">${d.sk.svg}</div>`},
    {cap:`Fault: ${Object.keys(d.sk.f).map(k=>`${k} ${d.sk.f[k]}%`).join(", ")}`,html:bar(Object.keys(d.sk.f).filter(k=>d.sk.f[k]>0).map((k,i)=>({label:`${k} ${d.sk.f[k]}%`,v:d.sk.f[k],who:k==="A"?"a":"b"})))}];
  if(d.pair)st.push({cap:`Compare s. ${d.pair.s}, ${d.pair.t.charAt(0).toLowerCase()+d.pair.t.slice(1)}: ${Object.keys(d.pair.f).map(k=>`${k} ${d.pair.f[k]}%`).join(", ")}`,html:`<div class="spsvg${d.pkPair?" spwk":""}">${d.pair.svg}</div>`});   // spwk: the wrong pick is this rule's split
  if(d.bar)T.fault(d.bar).steps.slice(1).forEach(s=>st.push(s));
  return {steps:st}}
};
/* ---------- calendars for deadline questions (task 179): the trigger, the period or count, the due day ----------
   Drawn only from what the question and its key say: a month or date in the stem, a day count in the key. */
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const MSH=MON.map(m=>m.slice(0,3));
const WORD={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,fifteen:15,thirty:30};
const DAYS=[31,28,31,30,31,30,31,31,30,31,30,31];
const addDays=(m,d,n)=>{d+=n;while(d>DAYS[m]){d-=DAYS[m];m=(m+1)%12}return [m,d]};
const strip=cls=>`<div class="sprow">${MSH.map((m,k)=>`<div class="spx ${W[cls(k)]||"wp"}" style="flex:1 1 0;min-width:0;font-size:13px;padding:0 1px">${m}</div>`).join("")}</div>`;
// a grid, 7 cells a row; cells: [{t, who}]
const grid=cells=>{let h="";for(let k=0;k<cells.length;k+=7){const row=cells.slice(k,k+7);while(row.length<7)row.push({t:"",who:"blank"});
  h+=`<div class="sprow" style="margin-top:3px">${row.map(c=>c.who==="blank"?`<div style="flex:1 1 0"></div>`:`<div class="spx ${W[c.who]||"wp"}" style="flex:1 1 0;min-width:0;padding:0 1px">${esc(c.t)}</div>`).join("")}</div>`}return h};
function calParse(q){const t=q.q,a=q.o[q.a];
  if(!/\b(how many (calendar |banking |business )?days|how long|by when|how soon|within what|within how|how much notice|minimum notice|when must)\b/i.test(t))return null;   // only questions that ask for a deadline
  // A. a return for an unlicensed insurer: the quarter that holds the month, then 30 days after its end
  let m=t.match(new RegExp(`\\bin (${MON.join("|")})\\b`));
  if(/unlicensed insurer/i.test(t)&&m){const mo=MON.indexOf(m[1]),qe=Math.floor(mo/3)*3+2,[dm,dd]=addDays(qe,DAYS[qe],30),due=`${MON[dm]} ${dd}`,qend=`${MON[qe]} ${DAYS[qe]}`;
    if(!a.includes(due)&&!a.includes(`30 days after ${qend}`))return null;
    return {kind:"cal",type:"quarter",mo,qs:qe-2,qe,dm,dd,due,qend}}
  // B. a date in the stem and one day count in the key
  const nums=[...a.matchAll(/\b(\d+)\s*(calendar |business |banking )?days?\b/gi)];
  m=t.match(new RegExp(`\\bon (${MON.join("|")}) (\\d{1,2})\\b`));
  if(m&&nums.length===1){const mo=MON.indexOf(m[1]),d=+m[2],n=+nums[0][1];if(n>31||/business|banking/i.test(nums[0][0]))return null;const [dm,dd]=addDays(mo,d,n);
    return {kind:"cal",type:"date",mo,d,n,dm,dd}}
  // C. a plain count of days (banking or business days skip the weekend, from the weekday the stem names)
  let n=nums.length===1?+nums[0][1]:null,kind=nums.length===1?(nums[0][2]||"").trim().toLowerCase():"";
  if(n==null){const w=a.trim().toLowerCase().replace(/\.$/,"");if(WORD[w]&&/\b(banking|business|calendar) days\b/i.test(t)){n=WORD[w];kind=t.match(/\b(banking|business|calendar) days\b/i)[1].toLowerCase()}}
  if(n==null||n<1||n>31||/;|,| and /.test(a.replace(/^within /i,"").replace(/ after .*$/,"")))return null;
  const wd=t.match(/\bon (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/);
  if((kind==="banking"||kind==="business")&&!wd)return null;
  /* OAP 1 1.7.3 / 1.7.4: a registered-mail notice period starts on the second day after mailing */
  const mail=!kind&&/registered mail/i.test(t)&&/cancel/i.test(t)&&(n===30||n===15);
  return {kind:"cal",type:"count",n,unit:kind,wd:wd?wd[1]:null,mail,np:npOf(q),npWhyOther:NPOTHER[typeof qid==="function"?qid(q.q):""]}}
const WK=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
/* task 360: OAP 1 1.7.3 / 1.7.4. A 1st or 2nd missed payment gets a 1.7.3 notice the client can still pay off; after two such notices in the
   term a 3rd, like any other reason, gets the shorter 1.7.4 notice. NP: the non-payment questions (by id) and the rung each one is about. */
const NP={vvxqtf:3,"6o0u7x":3,"1ylm3l9":3,"75p010":1,"1b54h5d":3,wf4rlf:3,hf5w1a:1,"8r1mgy":1};
const npOf=q=>typeof qid==="function"&&q&&q.q?NP[qid(q.q)]||0:0;
/* task 442: a reason other than a missed payment has no 1st or 2nd rung, so these three get only the 1.7.4 rule: its two notice periods, the
   question's own one lit. The value is what the question says the reason is, if it says one. */
const NPOTHER={vvxqtf:"",wf4rlf:"","1b54h5d":", here a material change in risk"};
const npOther=(why,n,pk=[])=>[{cap:`A reason other than a 1st or 2nd missed payment${why}: 5 days in person, by courier or electronically (if the client agreed), 15 by registered mail (OAP 1 1.7.4)`,
  html:`<div class="sprow">${[["In person, courier or electronic: 5 days",5],["Registered mail: 15 days",15]].map(([t,k])=>`<div class="spx ${W[k===n?"a":pk.includes(2)?"x":"pot"]}" style="flex:1 1 0;min-width:0"><span style="min-width:0">${t}</span></div>`).join("")}</div>`}];   // one span: the icons added to these words must not become boxes of their own
// the rung the question is about in the answer colour; the rung of a wrong pick (pk) in the second colour
// task 409: each step adds its own rung; rungs still to come are not drawn (a dashed box that only changes colour later adds nothing)
const npRow=(on,up,pk=[])=>`<div class="sprow">${["1st miss","2nd miss","3rd miss"].map((t,k)=>k>up?"":`<div class="spx ${W[k===on-1?"a":pk.includes(k)?"x":"pot"]}" style="flex:1 1 0;min-width:0">${t}</div>`).join("")}</div>`;
const npSteps=(on,pk)=>[
  {cap:"1st missed payment: a written notice, 10 days in person, by courier or electronically (if you agreed), 30 by registered mail. Paying what you owe plus a fee in time stops it (OAP 1 1.7.3)",html:npRow(on,0,pk)},
  {cap:"2nd missed payment in the same policy term: the same notice again. Paying in time still stops the cancellation (OAP 1 1.7.3)",html:npRow(on,1,pk)},
  {cap:"3rd missed payment after two notices this policy term, or any other reason: 5 days in person, by courier or electronically, 15 by registered mail; a late payment can be refused (OAP 1 1.7.4)",html:npRow(on,2,pk)}];
// a wrong pick: its rung (10 or 30 days, or paying by noon: the 1st and 2nd; 5 or 15 days: the 3rd) and its own why-not line from the explanation
const npPick=o=>/\b(5|15)[- ]days?\b/.test(o)?[2]:/\b(10|30)[- ]days?\b|\bnoon\b/i.test(o)?[0,1]:[];
const npWhy=(q,o)=>{const seg=((q.e.split("Why not the others:")[1]||"").split(/(?=“)/)).find(x=>{const m=x.match(/^“([^”]*)”/);return m&&o.startsWith(m[1].replace(/…$/,""))});return seg?"Your pick: "+seg.trim().replace(/[;.]$/,""):null};
const npParse=(q,o)=>{const on=npOf(q);return on?{kind:"np",on,pk:o?npPick(o):[]}:null};
T.np=d=>({title:"1st, 2nd, 3rd missed payment",steps:npSteps(d.on,d.pk||[])});
T.cal=function(d){const r=calSteps(d);if(r&&d.npWhyOther!=null){r.steps=npOther(d.npWhyOther,d.n,d.npPk||[]).concat(r.steps);r.title="Any other reason: the notice days"}
  else if(r&&d.np){r.steps=npSteps(d.np,d.npPk||[]).concat(r.steps);r.title="1st, 2nd, 3rd missed payment, then the days"}return r};
function calSteps(d){
  if(d.type==="quarter"&&window.QUARTERS)return {steps:[{cap:QUARTERS.capOf(d.mo),html:QUARTERS.yearHTML(d.mo)}],answer:`Due ${d.due}`,wire:true};   // task 358
  if(d.type==="quarter"){const inQ=k=>k>=d.qs&&k<=d.qe;return {steps:[
    {cap:`The risk is placed in ${MON[d.mo]}`,html:strip(k=>k===d.mo?"b":"pot")},
    {cap:`${MON[d.mo]} is in the ${MSH[d.qs]}–${MSH[d.qe]} quarter, which ends ${d.qend}`,html:strip(k=>k===d.mo?"b":inQ(k)?"a":"pot")},
    {cap:`Add 30 days after ${d.qend}: due ${d.due}`,html:strip(k=>k===d.mo?"b":k===d.dm?"a":inQ(k)?"pot":"none")+note(`amber: placed · purple: due ${d.due}`)}],answer:`Due ${d.due}`}}
  if(d.type==="date"){const cells=[];for(let k=0;k<=d.n;k++){const [m,dd]=addDays(d.mo,d.d,k);cells.push({t:`${MSH[m]} ${dd}`,k})}
    // task 409: day 0 alone, then the days counted, then the last day named on its cell (each step adds a shape or a word, not only a colour)
    const g=(f,last,only0)=>grid(cells.filter(c=>!only0||c.k===0).map(c=>({t:last&&c.k===d.n?c.t+" · last day":c.t,who:f(c.k)})));return {steps:[
    {cap:`Day 0 is ${MON[d.mo]} ${d.d}`,html:g(k=>k===0?"b":"none",0,1)},
    {cap:`Count ${d.n} days, starting the next day`,html:g(k=>k===0?"b":"pot")},
    {cap:`Day ${d.n} is the last day: ${MON[d.dm]} ${d.dd}`,html:g(k=>k===0?"b":k===d.n?"a":"pot",1)}],answer:`By ${MON[d.dm]} ${d.dd}`}}
  // a count
  const skip=d.unit==="banking"||d.unit==="business",cells=[];
  if(skip){let w=WK.indexOf(d.wd.slice(0,3)),c=0;cells.push({t:`${WK[w]} 0`,k:0});while(c<d.n){w=(w+1)%7;if(w>=5)cells.push({t:WK[w],k:-1});else{c++;cells.push({t:`${WK[w]} ${c}`,k:c})}}}
  else if(d.mail){cells.push({t:"mailed",k:0},{t:"next day",k:-1});for(let k=1;k<=d.n;k++)cells.push({t:String(k),k})}
  else for(let k=0;k<=d.n;k++)cells.push({t:k?String(k):"day 0",k});
  const g=(f,last,only0)=>grid(cells.filter(c=>!only0||c.k===0).map(c=>({t:last&&c.k===d.n?c.t+" · last day":c.t,who:c.k<0?"none":f(c.k)})));const u=d.unit?d.unit+" days":"days";
  if(d.mail){const sec=d.n===30?"1.7.3":"1.7.4";return {steps:[
    {cap:"Day 0: the insurer mails the registered letter",html:g(k=>k===0?"b":"none",0,1)},
    {cap:`The ${d.n} days start on the second day after mailing (OAP 1 ${sec})`,html:g(k=>k===0?"b":"pot")},
    {cap:`Day ${d.n} is the last day`,html:g(k=>k===0?"b":k===d.n?"a":"pot",1)}]}}
  return {steps:[
    {cap:skip?`Day 0: ${d.wd}, the day it happens`:"Day 0 is the day it happens",html:g(k=>k===0?"b":"none",0,1)},
    {cap:skip?`Count ${d.n} ${u}, skipping Saturday and Sunday (check for a holiday too)`:`Count ${d.n} ${u}, starting the next day`,html:g(k=>k===0?"b":"pot")},
    {cap:`Day ${d.n} is the last day`,html:g(k=>k===0?"b":k===d.n?"a":"pot",1)}]}}

/* ---------- process scenes (who does what, and by when): figures, an arrow with an envelope, day boxes, the answer ----------
   An arrow means something goes from one to the other, so it always carries a named item (task 397). mode says when nothing travels:
   "stopped" (not sent: the arrow stops at a bar, the envelope is crossed out), "off" (no longer in force: the paper crossed out, no arrow),
   "kept" (held, looked at or decided there: the paper, no arrow).
   data: {actors:[{name,role}], steps:[{cap,from,to,item,days}], answer, cite, pictureIt}; every fact comes from the question's own
   explanation and cite. role: committee (3 heads over a box with its name) or a person: broker, insurer, client, person. */
const RC={committee:"#7a5bd0",broker:"#3b5bdb",insurer:"#2b8a7e",client:"#c98a10",person:"#5b7083",court:"#3d4f8f",regulator:"#8a4f9e"};
const lines2=(t,max,n=2)=>{const w=String(t).split(/\s+/),out=[""];for(const x of w){const c=out[out.length-1];if(!c||(c+" "+x).length<=max)out[out.length-1]=c?c+" "+x:x;else out.push(x)}
  if(out.length>n)out.splice(n-1,out.length,out.slice(n-1).join(" "));return out};
const fits=(ls,max)=>ls.every(l=>l.length<=max);
const tl=(x,y,ls,cls,fill)=>`<text x="${x}" y="${y}" text-anchor="middle" class="${cls}"${fill?` style="fill:${fill}"`:""}>${ls.map((l,k)=>`<tspan x="${x}" dy="${k?16:0}">${esc(l)}</tspan>`).join("")}</text>`;
function figure(x,a){const c=RC[a.role]||RC.person;
  if(a.role==="committee"){let ls=lines2(a.name,15);if(!fits(ls,15))ls=lines2(a.name.replace(/ Committee$/,"").replace(/ and /g," & "),15);/* the three heads already say "committee" */return [-20,0,20].map(dx=>`<circle cx="${x+dx}" cy="14" r="8" fill="${c}"/>`).join("")+`<rect x="${x-60}" y="25" width="120" height="44" rx="9" fill="${c}"/>`+tl(x,ls.length>1?43:52,ls,"spf","#fff")}
  const ls=lines2(a.name,14,3);return `<circle cx="${x}" cy="14" r="11" fill="${c}"/><rect x="${x-16}" y="28" width="32" height="38" rx="10" fill="${c}"/>`+tl(x,84,ls,"spf")}
const ENV=(x,y)=>`<g class="spit" data-x="${x}" transform="translate(${x-15} ${y-10})"><rect width="30" height="20" rx="3" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><path d="M1 2 L15 12 L29 2" fill="none" stroke="var(--ink)" stroke-width="2"/></g>`;
const PAPER=(x,y)=>`<g class="spit" data-x="${x}" transform="translate(${x-11} ${y-13})"><rect width="22" height="27" rx="2" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><path d="M5 8 H17 M5 13 H17 M5 18 H13" fill="none" stroke="var(--ink)" stroke-width="2"/></g>`;
const CROSS=(x,y)=>`<path class="spx0" d="M${x-19} ${y-13} L${x+19} ${y+13} M${x+19} ${y-13} L${x-19} ${y+13}" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
function scene(actors,st){const by=n=>n==null?null:actors.find(a=>a.name===n),f=by(st.from),t=by(st.to);
  // the arrow runs between the two figures; with no sender (or no receiver) named, it comes from (or goes to) nothing
  const L=58,R=242,stay=st.mode==="off"||st.mode==="kept",
    arrow=(x1,x2)=>stay?"":st.mode==="stopped"?`<path class="spstop" d="M${x1} 47 H${x2-12}" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 5" fill="none"/><path d="M${x2-8} 36 V58" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>`:`<path class="sparw" d="M${x1} 47 H${x2-10}" stroke="var(--ink)" stroke-width="3" fill="none"/><path d="M${x2-12} 40 L${x2} 47 L${x2-12} 54 Z" fill="var(--ink)"/>`,
    il=st.item?lines2(st.item,11):[],iy=il.some(l=>l.length>9)?84:72,   // a long word ("application") goes lower, clear of the committee boxes beside it (task 394)
    item=x=>st.item?(stay?PAPER:ENV)(x,stay?38:30)+(st.mode==="off"||st.mode==="stopped"?CROSS(x,stay?38:30):"")+tl(x,iy,il,"spf"):"";
  let svg="";
  if(f&&t&&f!==t)svg=figure(L,f)+figure(R,t)+(st.item?arrow(L+60,R-58):"")+item(150);
  else if(t&&!f)svg=(st.item?arrow(8,R-58)+item(92):"")+figure(R,t);
  else if(f&&!t)svg=figure(L,f)+(st.item?stay?item(150):st.mode==="stopped"?arrow(L+60,230)+item(170):arrow(L+60,296)+item(208):"");
  else if(f)svg=figure(150,f);
  const pic=svg?`<div class="spsvg"><svg viewBox="0 0 300 ${Math.max(76,il.length?iy+16*(il.length-1)+6:0,...[f,t].filter(Boolean).map(a=>a.role==="committee"?76:84+16*(lines2(a.name,14,3).length-1)+6))}" role="img" aria-label="${esc(st.cap)}">${svg}</svg></div>`:"";
  let cal="";if(st.days>0&&st.days<=60){const n=st.days,cells=[];for(let k=1;k<=n;k++)cells.push({t:String(k),who:k===n?"a":"pot"});cal=`<p class="spk" style="margin:6px 0 2px">${n} ${st.banking?"banking days":"days"}</p>`+grid(cells)}
  return pic+cal}
// a short answer (money, days, a name) in CAPS; a longer one in the key's own words, or in sentence case, which reads better on a phone
const ACR=/\b(RIBO|FSRA|CEO|OAP|OPCF|DC-PD|SABS|E&O|CGL|RIB|ACV|QRC)\b/gi;
function answerText(a,q){a=String(a||"");if(a.length<=20)return a.toUpperCase();const k=q&&q.o[q.a];if(k&&k.toUpperCase()===a.toUpperCase())return k;
  if(a!==a.toUpperCase())return a;const s=a.toLowerCase().replace(ACR,m=>m.toUpperCase());return s.charAt(0).toUpperCase()+s.slice(1)}
/* task 358: an unlicensed-insurer return (Reg. 991 s. 10 (3)): the quarter-end step shows the year (quarters.js), worked out from the rule,
   in place of the bare 30-day grid; its step stays lit while the year plays */
// the question's own why-not line for a wrong pick (text or option index): "Your pick: “…”: why it doesn't fit"; null for the key or no line
function pickSeg(q,po){if(!q||po==null)return null;const o=typeof po==="number"?q.o[po]:po;if(o==null||o===q.o[q.a])return null;
  const seg=((q.e||"").split("Why not the others:")[1]||"").split(/(?=“)/).find(x=>{const m=x.match(/^“([^”]*)”/);return m&&o.startsWith(m[1].replace(/…$/,""))});
  return seg?"Your pick: "+seg.trim().replace(/[;.]$/,""):null}
function fromProcess(d,pick,q){if(!d||!Array.isArray(d.actors)||!Array.isArray(d.steps)||!d.steps.length)return null;
  const Y=window.QUARTERS,c=Y&&q?calParse(q):null,yq=c&&c.type==="quarter"?c:null;let yi=-1;
  const pm=yq&&typeof pick==="string"&&/^([A-Z][a-z]+) \d{1,2}$/.exec(pick),pk=pm?MON.indexOf(pm[1]):-1;   // task 374d: a picked wrong due day's month
  const steps=d.steps.map((st,k)=>{const cap=String(st.cap).replace(/^\s*\d+[.)]\s*/,"");
    if(yq&&yi<0&&/quarter ends/i.test(cap)){yi=k;return {cap:Y.capOf(yq.mo),html:Y.yearHTML(yq.mo,pk)}}
    return {cap,html:scene(d.actors,yq&&st.days===30?Object.assign({},st,{days:null}):st)}});
  if(yq&&yi<0){yi=Math.min(1,steps.length);steps.splice(yi,0,{cap:Y.capOf(yq.mo),html:Y.yearHTML(yq.mo,pk)})}
  const ms=[];if(yi>=0)ms[yi]=Y.MS;
  const el=render({title:"Step by step",steps,answer:"",why:pickSeg(q,pick),ms});if(yi>=0)Y.wire(el);
  const box=document.createElement("div");box.className="spok";box.innerHTML=`<b>${esc(answerText(d.answer,q))}</b>${d.cite?`<span>${esc(d.cite)}</span>`:""}`;
  const last=el.querySelectorAll(".sps");last[last.length-1].appendChild(box);
  if(d.pictureIt){const pi=document.createElement("p");pi.className="spk";pi.textContent="Picture it: "+d.pictureIt;last[last.length-1].appendChild(pi)}
  return el}

/* ---------- cause chain (proximate cause): the stem's own chain of events as dominoes; the first one started it ----------
   Only when the stem itself tells the chain in one sentence ("X strikes Y, which falls on Z and breaks W, causing V") and the
   key is proximate cause. The principle's name stays on the picture: in the title from step 1 and on the first domino at the end. */
const ICO={bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',tree:'<path d="M12 21v-5"/><path d="M12 3l6 9H6z"/><path d="M12 8l5 8H7z"/>',
  house:'<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',pipe:'<path d="M3 9h10a4 4 0 0 1 4 4v8"/><path d="M3 14h6a3 3 0 0 1 3 3v4"/>',
  drop:'<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z"/>',fire:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 2 3 4"/>',
  wind:'<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/>',car:'<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="16.5" cy="18" r="1.5"/>'};
const icoFor=t=>{for(const [re,k] of [[/lightning|bolt/i,"bolt"],[/tree|branch/i,"tree"],[/pipe/i,"pipe"],[/water|flood|leak/i,"drop"],[/fire|smoke|burn/i,"fire"],[/wind|storm/i,"wind"],[/car|truck|vehicle/i,"car"],[/house|roof|home|building/i,"house"]])if(re.test(t))return ICO[k];return ""};
function chainParse(q){const a=q.o[q.a];if(!/proximate cause|dominant cause/i.test(a))return null;
  const first=q.q.split(/(?<=\.)\s+/)[0].replace(/\.$/,"");
  const parts=first.split(/,\s*which\s+|\s+and\s+(?=[a-z]+s\b)|,\s*causing\s+|,\s*then\s+/).map(x=>x.trim()).filter(Boolean);
  if(parts.length<3||parts.length>5||parts.some(x=>x.split(/\s+/).length>7||x.split(/\s+/).length<2))return null;
  return {kind:"chain",links:parts.map(x=>x.charAt(0).toUpperCase()+x.slice(1))}}
const domino=(t,k,o={})=>`<div class="spdom${o.first?" first":""}${o.dim?" dim":""}">${o.first?'<span class="spbadge">PROXIMATE CAUSE</span>':""}`+
  `<span class="spnum">${k+1}</span>${icoFor(t)?`<svg viewBox="0 0 24 24" aria-hidden="true">${icoFor(t)}</svg>`:""}<span>${esc(t)}</span></div>`;
T.chain=function(d){const L=d.links,n=L.length,col=(upto,first)=>`<div class="spchain">${L.map((t,k)=>k<=upto?domino(t,k,{first:first&&k===0}):"").join('<span class="sparr" aria-hidden="true">↓</span>'.replace(/^/,""))}</div>`;
  const steps=L.map((t,k)=>({cap:k===0?`It starts: ${t.charAt(0).toLowerCase()+t.slice(1)}`:k===n-1?`So: ${t.charAt(0).toLowerCase()+t.slice(1)}`:`Next: ${t.charAt(0).toLowerCase()+t.slice(1)}`,html:domino(t,k)}));
  steps.push({cap:"The domino that started the chain = PROXIMATE CAUSE",html:`<div class="spchain row">${L.map((t,k)=>domino(t,k,{first:k===0,dim:k>0})).join("")}</div>`});
  return {title:"PROXIMATE CAUSE = the first domino",steps,answer:`Proximate cause: ${L[0].charAt(0).toLowerCase()+L[0].slice(1)}`}};

// a typed picture as steps: kind and parsed data from pics.js; the answer line is the key itself; why: a line for the student's pick
const FDRNOTE={"1d4jyj9":". Snow, poor visibility and pedestrians change nothing (s. 3)"};   // task 442: a question about what the rule leaves out says so under its crash
function typed(d,q,why){const f=T[d.kind];if(!f)return null;const r=f(d);if(!r||!r.steps.length)return null;
  const fn=d.kind==="fdr"&&q&&typeof qid==="function"&&FDRNOTE[qid(q.q)];if(fn)r.steps[r.steps.length-1].cap+=fn;
  const el=render({title:r.title||"Step by step",steps:r.steps,answer:r.answer||(q?`Answer: ${q.o[q.a]}`:""),why,ms:r.ms});return r.wire&&window.QUARTERS?QUARTERS.wire(el):el}

window.STEPS={sayLine,pickSeg,answerText,render,player,bar,pieces,note,fromData,fromProcess,typed,calParse,chainParse,npParse,npPick,npWhy,esc,capFit,setCap,CAPMAX};
})();
