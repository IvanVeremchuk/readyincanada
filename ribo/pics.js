/* Pictures with the question's own numbers (task 173), under the explanation in Practice and in mock results
   (never during a mock: they come in through the same XPL.qlink hook as the "How to think" blocks).
   Five kinds: co-insurance, sharing between policies, the DC-PD / Collision fault split, the equity minimum and the
   pro-rata refund. Each parser reads the numbers from the question, works the answer out, and draws a picture ONLY
   when its result equals the question's own key. No match, no picture.
   Colours are the site's theme colours (light and dark). SVG width 300 units, scaled to the card: fits a 390 px phone. */
(function(){
const W=300;
const money=s=>+String(s).replace(/[$,\s]/g,"");
const fmt=n=>"$"+Math.round(n).toLocaleString("en-US");
const nums=t=>(String(t).match(/\$\d[\d,]*/g)||[]).map(money);
const all=(re,t)=>[...String(t).matchAll(re)].map(m=>money(m[1]));
const uniq=a=>[...new Set(a)];
const near=(a,b)=>Math.abs(a-b)<0.5;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const keyNums=q=>nums(q.o[q.a]);

/* ---------- parsers: q -> {kind, ...} or null ---------- */
function coins(q){const t=q.q;if(!/co-?insurance/i.test(t))return null;
  const pct=uniq(all(/(\d+)%\s*co-?insurance/gi,t).concat(all(/co-?insurance clause is (\d+)%/gi,t)));if(pct.length!==1)return null;const p=pct[0]/100;
  const vals=uniq(all(/(?:worth|valued at|would cost|costs?|rebuild cost(?: is)?|now costs)\s+(\$[\d,]+)(?!\s*(?:of damage|loss))/gi,t).concat(all(/(\$[\d,]+)\s+rebuild cost/gi,t)).concat(all(/cost it (\$[\d,]+) to buy/gi,t)));
  const car=uniq(all(/(?:insured for|carries(?: only)?(?: a)?|insured (?:his|her|the) house for|limit is|carries)\s+(\$[\d,]+)/gi,t).concat(all(/(\$[\d,]+)\s+limit/gi,t)).concat(all(/insured the house for\s+(\$[\d,]+)/gi,t)));
  const loss=uniq(all(/(\$[\d,]+)\s+(?:covered |fire )?loss/gi,t).concat(all(/loss (?:is|of)\s+(\$[\d,]+)/gi,t)).concat(all(/(\$[\d,]+)\s+of damage/gi,t)).concat(all(/After a\s+(\$[\d,]+)\s+fire/gi,t)).concat(all(/destroys stock that cost (\$[\d,]+)/gi,t)));
  const ign=/ignoring (the |any )?deductible|before the deductible/i.test(t);
  const ded=ign?[0]:uniq(all(/(\$[\d,]+)\s+deductible/gi,t).concat(all(/deductible is\s+(\$[\d,]+)/gi,t)));
  if(car.length>1||ded.length>1||!vals.length||(!car.length&&loss.length))return null;const C=car[0]||0,D=ded[0]||0,key=keyNums(q);if(key.length!==1)return null;const K=key[0];
  const left=/left for .{1,20} to pay/i.test(t);
  const hits=[];
  for(const V of vals){const R=p*V;
    if(!loss.length){if(/least amount of insurance/i.test(t)&&near(R,K))hits.push({V,R,C,L:null,D:0,paid:null,need:true});continue}
    if(loss.length!==1)continue;const L=loss[0],full=C>=R-0.5,share=full?1:C/R;
    for(const after of D&&!full?[true,false]:[true]){let paid=full?L-D:after?share*L-D:share*(L-D),cap=false;
      if(paid>C){paid=C;cap=true}const ans=left?L-paid:paid;
      if(near(ans,K)&&paid>=0)hits.push({V,R,C,L,D,paid,after,left,full,cap})}}
  if(hits.length!==1)return null;return Object.assign({kind:"coins",p,rebuild:/rebuild/i.test(t)},hits[0])}

function share(q){const t=q.q;const m=[...t.matchAll(/(?:Insurer|Policy)\s+([A-Z])\b[^$]{0,40}?(\$[\d,]+)/g)];
  const lim=uniq(m.map(x=>x[1])).map(n=>({n,v:money(m.find(x=>x[1]===n)[2])}));if(lim.length!==2)return null;
  const tot=lim[0].v+lim[1].v,key=keyNums(q);if(key.length!==1)return null;const K=key[0];
  const who=(t.match(/(?:how much does|most) (?:Insurer|Policy)\s+([A-Z])\b/i)||[])[1];const ask=lim.find(x=>x.n===who);if(!ask)return null;
  const loss=uniq(all(/loss of\s+(\$[\d,]+)/gi,t).concat(all(/(\$[\d,]+)\s+(?:covered )?loss/gi,t)));
  if(/pro rata/i.test(t)&&loss.length===1){const L=loss[0],pay=ask.v/tot*L;return near(pay,K)?{kind:"share",mode:"loss",lim,tot,base:L,ask:ask.n}:null}
  if(/does not own|doesn't own|friend's car/i.test(t)){const H=Math.max(lim[0].v,lim[1].v),pay=ask.v/tot*H;return near(pay,K)?{kind:"share",mode:"highest",lim,tot,base:H,ask:ask.n}:null}
  return null}

function fault(q){const t=q.q;if(!/at fault/i.test(t)||/two accidents|trailer|laptop|golf|clubs|actual cash value|elects? not/i.test(t))return null;
  const pc=uniq(all(/(\d+)% at fault/gi,t));let f;if(pc.length===1)f=pc[0]/100;else if(!pc.length&&/\bnot at fault\b/i.test(t))f=0;else return null;
  const dmg=uniq(all(/(\$[\d,]+)\s+of damage/gi,t).concat(all(/damage (?:to (?:their|his|her) car )?(?:is|of)\s+(\$[\d,]+)/gi,t)).concat(all(/car damage is\s+(\$[\d,]+)/gi,t)).concat(all(/car by (\$[\d,]+)/gi,t)));if(dmg.length!==1)return null;const L=dmg[0];
  const dd=/DC-?PD (?:with |has )?no deductible/i.test(t)?[0]:uniq(all(/DC-?PD deductible (?:is |of )?(\$[\d,]+)/gi,t).concat(all(/(\$[\d,]+)\s+DC-?PD deductible/gi,t)).concat(all(/DC-?PD deductible and (?:her|his|their) Collision deductible are both\s+(\$[\d,]+)/gi,t)));
  const cd=/no collision/i.test(t)?[]:uniq(all(/Collision (?:with a |deductible (?:is |of )?)(\$[\d,]+)/gi,t).concat(all(/collision with a\s+(\$[\d,]+)/gi,t)).concat(all(/are both\s+(\$[\d,]+)/gi,t)));
  if(dd.length>1||cd.length>1)return null;
  const Dd=dd.length?dd[0]:null,Dc=cd.length?cd[0]:null;
  const dcpd=Dd==null?null:(1-f)*(L-Dd),col=Dc==null?null:f*(L-Dc);
  const key=keyNums(q),opts=[];if(dcpd!=null)opts.push(dcpd);if(col!=null)opts.push(col);if(dcpd!=null&&col!=null)opts.push(dcpd+col);
  const ok=key.length===1?opts.some(o=>near(o,key[0])):key.length===2&&dcpd!=null&&col!=null&&near(key[0],dcpd)&&near(key[1],col);
  if(!ok||(Dd==null&&Dc==null))return null;return {kind:"fault",f,L,Dd,Dc,dcpd,col}}

function equity(q){const t=q.q;if(!/equity/i.test(t))return null;
  const corp=/corporation|Inc\.|partnership/i.test(t),sole=/sole propriet/i.test(t);if(corp===sole)return null;const floor=corp?5000:2500;
  const eo=all(/E&O (?:policy )?deductible (?:is )?(\$[\d,]+)/gi,t).concat(all(/E&O policy has a\s+(\$[\d,]+)\s+deductible/gi,t));
  const fi=all(/fidelity (?:policy )?deductible (?:is )?(\$[\d,]+)/gi,t).concat(all(/fidelity policy a\s+(\$[\d,]+)\s+deductible/gi,t));
  const hi=all(/highest deductible[^$]{0,40}(\$[\d,]+)/gi,t);
  let ded;if(eo.length===1&&fi.length===1)ded=[["E&O deductible",eo[0]],["Fidelity deductible",fi[0]]];else if(hi.length===1&&!eo.length)ded=[["Highest deductible",hi[0]]];else return null;
  if(/how much more|what happens/i.test(t))return null;
  const need=Math.max(floor,...ded.map(d=>d[1])),key=keyNums(q);if(!key.length||!near(key[0],need))return null;
  return {kind:"equity",floor,corp,ded,need}}

function refund(q){const t=q.q;if(!/refund/i.test(t)||!/insurer ends|insurer cancels|insurer terminates/i.test(t))return null;
  const P=all(/(\$[\d,]+)\s+premium/gi,t),T=all(/(\d+)-month/g,t),U=all(/After (\d+) months?/gi,t);if(P.length!==1||T.length!==1||U.length!==1)return null;
  const r=P[0]-P[0]*U[0]/T[0],key=keyNums(q);if(key.length!==1||!near(r,key[0]))return null;return {kind:"refund",P:P[0],T:T[0],U:U[0],r}}

// who must prove it: named perils vs all risks (a picture without numbers, for the questions that ask exactly this)
function burden(q){const t=q.q+" "+q.o[q.a];if(!/named perils?/i.test(t)||!/all risks|named perils contract/i.test(t))return null;
  if(!/burden of proof|who must (show|prove)|must show that|must prove/i.test(q.q))return null;return {kind:"burden"}}

const PARSERS=[coins,fault,share,equity,refund,burden];
function parse(q){if(!q||!q.q||!q.o)return null;for(const f of PARSERS){try{const r=f(q);if(r)return r}catch(e){}}return null}

/* ---------- drawing ---------- */
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const CH=6.6;   // average width of one character at 12.5 px, in SVG units
const wrap=(s,w)=>{const max=Math.max(10,Math.floor(w/CH)),out=[];let line="";String(s).split(" ").forEach(word=>{if(line&&(line+" "+word).length>max){out.push(line);line=word}else line=line?line+" "+word:word});if(line)out.push(line);return out};
const fits=s=>String(s).length*7.2+10;   // room a bar label needs, bold 12 px
const tx=(x,y,s,c="pt",a="start")=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${esc(s)}</text>`;
const rect=(x,y,w,h,c)=>w>0?`<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(0,w).toFixed(1)}" height="${h}" rx="3" class="${c}"/>`:"";
function svg(h,body,label){return `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title>${body}</svg>`}
/* a little canvas: lines of text that wrap, bars, and legend rows with a colour square */
function canvas(){const c={y:2,b:"",
  line(s,cls="pt"){wrap(s,W).forEach(l=>{c.y+=15;c.b+=tx(0,c.y,l,cls)});c.y+=4;return c},
  key(sw,s,cls="pt"){const ls=wrap(s,W-18);c.b+=rect(0,c.y+4,12,12,sw);ls.forEach(l=>{c.y+=15;c.b+=tx(18,c.y,l,cls)});c.y+=5;return c},
  bar(w,h,cls){c.b+=rect(0,c.y,w,h,cls);c.y+=h+6;return c},
  gap(n){c.y+=n;return c},
  done(label){return svg(c.y+4,c.b,label)}};return c}

function drawCoins(d){const c=canvas(),sc=W/d.V;
  c.line(`${d.rebuild?"Rebuild cost":"Value"}: ${fmt(d.V)}`).bar(d.V*sc,14,"pv");
  c.line(`Required: ${Math.round(d.p*100)}% × ${fmt(d.V)} = ${fmt(d.R)}`).bar(d.R*sc,14,"pr");
  if(d.need)return c.line(`Least to carry with no penalty: ${fmt(d.R)}`,"pt pb").done("Co-insurance: the required amount");
  const ok=d.C>=d.R-0.5;c.line(`Carried: ${fmt(d.C)} (${ok?"enough":"short"})`).bar(d.C*sc,14,ok?"pok":"pc").gap(4);
  if(d.full){c.line(`Carried is at least the required amount: no penalty. Loss ${fmt(d.L)}:`,"pt pb");
    const pw=(d.L-d.D)/d.L*W;c.b+=rect(0,c.y,pw,22,"ppaid")+rect(pw,c.y,W-pw,22,"pded");c.gap(30);
    c.key("ppaid",`Insurer pays ${fmt(d.paid)}${d.D?`: the loss less the ${fmt(d.D)} deductible`:": the whole loss"}`);
    if(d.D)c.key("pded",`Deductible: ${fmt(d.D)}`);
    return c.done("Co-insurance met: the loss is paid in full")}
  const g=gcd(Math.round(d.C),Math.round(d.R)),n=Math.round(d.C)/g,den=Math.round(d.R)/g,pieces=den<=12;
  c.line(`Share paid: ${fmt(d.C)} ÷ ${fmt(d.R)}${pieces?` = ${n}/${den}`:""}.`,"pt pb");
  c.line(pieces?`The ${fmt(d.L)} loss in ${den} pieces of ${fmt(d.L/den)}:`:`The ${fmt(d.L)} loss:`);
  if(pieces){const pw=W/den;for(let k=0;k<den;k++){c.b+=rect(k*pw+1,c.y,pw-2,24,k<n?"ppaid":"pgrey");
    const lab=fmt(d.L/den).replace(/,000$/,"k");if(pw>=fits(lab))c.b+=tx(k*pw+pw/2,c.y+16,lab,k<n?"pin":"pin2","middle")}}
  else{const pw=d.C/d.R*W;c.b+=rect(0,c.y,pw,24,"ppaid")+rect(pw,c.y,W-pw,24,"pgrey")}
  c.gap(32);const insurer=d.C/d.R*d.L;
  c.key("ppaid",`Insurer's share: ${fmt(insurer)}${d.D&&d.after&&!d.cap?`, less the ${fmt(d.D)} deductible = ${fmt(d.paid)}`:""}`);
  c.key("pgrey",`Penalty, the owner pays: ${fmt(d.L-insurer)}`);
  if(d.cap)c.line(`But never more than the limit: paid ${fmt(d.C)}`,"pt pb");
  if(d.D&&!d.after)c.line(`Here the ${fmt(d.D)} deductible comes off the loss first: paid ${fmt(d.paid)}`);
  return c.done(`Co-insurance with this question's numbers: insurer pays ${fmt(d.paid)}`)}

function drawShare(d){const c=canvas(),[A,B]=d.lim,wa=A.v/d.tot*W;
  const split=()=>{c.b+=rect(0,c.y,wa-1,22,"ppaid")+rect(wa+1,c.y,W-wa-1,22,"pr");
    const la=`${A.n}: ${Math.round(A.v/d.tot*100)}%`,lb=`${B.n}: ${Math.round(B.v/d.tot*100)}%`;if(wa>=fits(la))c.b+=tx(wa/2,c.y+15,la,"pin","middle");if(W-wa>=fits(lb))c.b+=tx(wa+(W-wa)/2,c.y+15,lb,"pin2","middle");c.gap(30)};
  c.line(`Limits: ${A.n} ${fmt(A.v)} + ${B.n} ${fmt(B.v)} = ${fmt(d.tot)}`,"pt pb");split();
  c.line(d.mode==="loss"?`The ${fmt(d.base)} loss is shared the same way:`:`They share the highest limit, ${fmt(d.base)}, the same way:`,"pt pb");split();
  c.key("ppaid",`${A.n} pays ${fmt(A.v/d.tot*d.base)}`,d.ask===A.n?"pt pb":"pt");
  c.key("pr",`${B.n} pays ${fmt(B.v/d.tot*d.base)}`,d.ask===B.n?"pt pb":"pt");
  return c.done("Sharing by limits")}

function drawFault(d){const c=canvas(),F=Math.round(d.f*100),N=100-F,sc=W/d.L;
  c.line(`Damage ${fmt(d.L)}, split by fault: you ${F}%, the other driver ${N}%`,"pt pb");
  // left: the part you didn't cause (DC-PD); right: your at-fault part (Collision). Grey = what you pay.
  const nw=(1-d.f)*W,dcPaid=d.dcpd==null?0:d.dcpd,colPaid=d.col==null?0:d.col;
  const l1=`not at fault ${N}%`,l2=`you ${F}%`;
  if(nw>=fits(l1)-10)c.b+=tx(nw/2,c.y+11,l1,"pt","middle");if(W-nw>=fits(l2)-10)c.b+=tx(nw+(W-nw)/2,c.y+11,l2,"pt","middle");c.gap(16);
  if(d.Dd!=null){c.b+=rect(0,c.y,dcPaid*sc,26,"ppaid")+rect(dcPaid*sc,c.y,nw-dcPaid*sc,26,"pgrey")}else c.b+=rect(0,c.y,nw,26,"pv");
  c.b+=rect(nw,c.y,colPaid*sc,26,"pr")+rect(nw+colPaid*sc,c.y,W-nw-colPaid*sc,26,"pgrey");
  if(nw>0&&nw<W)c.b+=`<line x1="${nw.toFixed(1)}" y1="${c.y-3}" x2="${nw.toFixed(1)}" y2="${c.y+29}" class="psep"/>`;c.gap(34);
  if(d.Dd!=null)c.key("ppaid",`DC-PD pays the ${N}% you didn't cause: ${N}% × ${fmt(d.L)}${d.Dd?` − ${N}% × ${fmt(d.Dd)} deductible`:""} = ${fmt(d.dcpd)}`);
  if(d.Dc!=null&&F>0)c.key("pr",`Collision pays your ${F}%: ${F}% × ${fmt(d.L)}${d.Dc?` − ${F}% × ${fmt(d.Dc)} deductible`:""} = ${fmt(d.col)}`);
  const parts=[];if(d.Dd)parts.push(`${N}% × ${fmt(d.Dd)}`);if(F>0)parts.push(d.Dc!=null?(d.Dc?`${F}% × ${fmt(d.Dc)}`:""):`your whole ${F}%, ${fmt(d.f*d.L)}, with no Collision`);
  const you=d.L-dcPaid-colPaid,pp=parts.filter(Boolean);
  if(you>0.5)c.key("pgrey",`You pay ${fmt(you)}${pp.length?`: ${pp.join(" + ")}`:""}`);
  if(d.dcpd!=null&&d.col!=null&&F>0&&N>0)c.line(`Paid in total: ${fmt(d.dcpd)} + ${fmt(d.col)} = ${fmt(d.dcpd+d.col)}`,"pt pb");
  return c.done("DC-PD and Collision split by fault")}

function drawBurden(){const c=canvas(),half=(W-10)/2;
  c.line("Who must prove it?","pt pb");const top=c.y+2;
  const col=(x,head,lines,who)=>{let y=top+16;let b=tx(x+8,y,head,"pt pb");y+=2;
    lines.forEach(s=>wrap(s,half-16).forEach(l=>{y+=15;b+=tx(x+8,y,l)}));y+=6;
    wrap(who,half-16).forEach(l=>{y+=15;b+=tx(x+8,y,l,"pt pb")});return {b,h:y-top+10}};
  const L=col(0,"Named perils",["A short list of causes: fire, wind, theft…","Not on the list: not covered."],"The INSURED must prove a listed peril caused the loss.");
  const R=col(half+10,"All risks",["Everything, except the exclusions.","Not excluded: covered."],"The INSURER must prove an exclusion applies.");
  const h=Math.max(L.h,R.h);c.b+=`<rect x="0" y="${top}" width="${half}" height="${h}" rx="8" class="pbox"/><rect x="${half+10}" y="${top}" width="${half}" height="${h}" rx="8" class="pbox2"/>`+L.b+R.b;c.y=top+h+6;
  c.line("Example, a burst pipe: on named perils the client shows it was a listed peril (sudden escape of water). On all risks it is covered unless the insurer shows an exclusion applies.");
  c.line("The list is the client's job, the exclusions are the insurer's job.","pt pb");
  return c.done("Burden of proof: named perils vs all risks")}

function drawEquity(d){const c=canvas(),rows=d.ded.concat([[`Floor for a ${d.corp?"corporation or partnership":"sole proprietor"}`,d.floor]]),sc=W/d.need;let won=false;
  rows.forEach(([lab,v])=>{const win=!won&&near(v,d.need);if(win)won=true;c.line(`${lab}: ${fmt(v)}`,win?"pt pb":"pt").bar(v*sc,14,win?"ppaid":"pgrey")});
  return c.line(`Minimum equity = the biggest of these: ${fmt(d.need)}`,"pt pb").done("Equity minimum: the bigger of the deductible and the floor")}

function drawRefund(d){const c=canvas(),pw=W/d.T;
  c.line(`${d.T} months for ${fmt(d.P)} = ${fmt(d.P/d.T)} a month. Ended after ${d.U}:`,"pt pb");
  for(let k=0;k<d.T;k++)c.b+=rect(k*pw+1,c.y,pw-2,24,k<d.U?"pgrey":"ppaid");c.gap(32);
  c.key("pgrey",`Used, the insurer keeps: ${d.U} × ${fmt(d.P/d.T)} = ${fmt(d.P*d.U/d.T)}`);
  c.key("ppaid",`Refund, pro rata: ${fmt(d.r)}`);return c.done("Pro-rata refund")}

const DRAW={coins:drawCoins,share:drawShare,fault:drawFault,equity:drawEquity,refund:drawRefund,burden:drawBurden};
function picture(q){const d=parse(q);return d?DRAW[d.kind](d):""}

const css=`.qpic{margin:12px 0 0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.qpic svg{width:100%;max-width:440px;height:auto;display:block}
.qpic .pt{font:500 12.5px var(--body,system-ui,sans-serif);fill:var(--ink)} .qpic .pb{font-weight:700}
.qpic .pin{font:700 12px var(--body,system-ui,sans-serif);fill:var(--paper)} .qpic .pin2{font:700 12px var(--body,system-ui,sans-serif);fill:var(--ink)}
.qpic .pv{fill:none;stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 3} .qpic .pr{fill:color-mix(in srgb,var(--accent) 30%,transparent)}
.qpic .pc{fill:color-mix(in srgb,var(--bad) 55%,transparent)} .qpic .pok{fill:var(--ok)}
.qpic .ppaid{fill:var(--accent)} .qpic .pgrey{fill:color-mix(in srgb,var(--muted) 40%,transparent)} .qpic .pded{fill:var(--ink)}
.qpic .psep{stroke:var(--ink);stroke-width:2} .qpic .pbox{fill:none;stroke:var(--accent);stroke-width:1.5} .qpic .pbox2{fill:none;stroke:var(--muted);stroke-width:1.5}
.qpic figcaption{font-size:14px;color:var(--muted);margin-top:4px}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

function place(host,q){if(!host||host.querySelector(":scope > .qpic"))return;const d=parse(q);if(!d)return;const s=DRAW[d.kind](d);
  const f=document.createElement("figure");f.className="qpic";f.dataset.kind=d.kind;f.setAttribute("data-noabbr","");f.innerHTML=s+(d.kind==="burden"?"":`<figcaption>The picture uses this question's numbers.</figcaption>`);
  const before=host.querySelector(":scope > .think")||host.querySelector(":scope > .qxpl")||host.querySelector(":scope > .nextrow");if(before)host.insertBefore(f,before);else host.appendChild(f)}

if(window.XPL&&XPL.qlink){const orig=XPL.qlink;XPL.qlink=function(host,q){const r=orig.apply(this,arguments);try{place(host,q)}catch(e){}return r}}
window.PICS={parse,picture,place};
})();
