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

/* Fault Determination Rules: the crash of the rule the question's own source cites (laws/fdr.js draws it), shown only when the
   question's answer agrees with that rule's split: "A 25%, B 75%", or a dollar key the DC-PD sum gives, or a 50/50 rule. */
const SKETCH=sec=>typeof window.FDR_SKETCH==="function"?window.FDR_SKETCH(sec):null;
const PAIR={"10 (5)":"10 (6)","10 (6)":"10 (5)","17 (1)":"17 (2)","17 (2)":"17 (1)"};   // task 374e: parked vs illegally stopped outside a town   // the same overtaking crash at an intersection (25/75) and at a driveway (50/50)
/* task 199: the rules a source names, in order: "s. 8", "s. 10 (5)", "s. 19 (a)" (6 to 19, the rules drawn as crashes); never OAP 1's "s. 6.4.2" */
const fdrRules=t=>{const out=[];for(const m of String(t||"").matchAll(/\bss?\.\s*(\d{1,2})(?:\s*\(\s*(\d+|[a-z])\s*\))?(?!\.?\d)/g)){if(+m[1]<6||+m[1]>19)continue;const r=m[1]+(m[2]?" ("+m[2]+")":"");if(!out.includes(r))out.push(r)}return out};
const sameRule=(a,b)=>String(a).replace(/\s+/g,"")===String(b).replace(/\s+/g,"");
// the one rule a question's own source cites (its cite line, else its explanation), when that rule is drawn: for a worded key or a math picture
function fdrOne(q){const src=(q.s||"")+" "+(q.e||"");if(!/\b668\b|Fault Determination/i.test(src+" "+q.q))return null;
  const own=fdrRules(q.s||q.e);if(own.length!==1)return null;const k=SKETCH(own[0]);return k&&!k.ill?k:null}
function fdrq(q){const src=(q.s||"")+" "+(q.e||"");if(!/\b668\b|Fault Determination/i.test(src+" "+q.q))return null;
  let sk=null;for(const r of fdrRules(src)){const k=SKETCH(r);if(k&&!k.ill){sk=k;break}}   /* a rule that gives no split of its own (an ill note) is skipped: the next rule named draws it */   // the first rule the source names
  if(!sk)return null;const ans=q.o[q.a],f=sk.f,even=Object.values(f).every(v=>v===Object.values(f)[0]);let ok=false,bar=null;
  const said=[...ans.matchAll(/\b(?:[Cc]ar )?([AB])(?:'s driver)?(?: is)?,? (\d+)%/g)].map(m=>[m[1],+m[2]]).concat([...ans.matchAll(/\b([AB])(?:'s driver)? (?:is )?not at fault/g)].map(m=>[m[1],0]));
  if(said.length)ok=said.every(([k,v])=>f[k]===v);
  else if(/\$\d/.test(ans)){   // a dollar key: the client's car is named in the stem; DC-PD pays the part the rule says they didn't cause
    const who=[...new Set([...q.q.matchAll(/\((?:Car|car) ([AB])\)|\b([AB])'s (?:damage|DC-PD|car)|drives car ([AB])\b/g)].map(m=>m[1]||m[2]||m[3]))];
    const k=who.length===1?who[0]:even?"A":null;
    if(k&&f[k]!=null){const d=fault({q:q.q.replace(/\b\d+% at fault\b/g,"")+` Client ${f[k]}% at fault.`,o:q.o,a:q.a});if(d){bar=d;ok=true}}}
  else{const pc=[...ans.matchAll(/(\d+)%/g)].map(m=>+m[1]).concat(/\bnot at fault\b/i.test(ans)?[0]:[]),vals=Object.values(f);
    // the stem uses car letters: they must be the rule's letters, so the car it asks about has the key's share ("Car A is:", "B's driver", "drives B")
    const lettered=/\b[Cc]ars? [ABC]\b|\b[ABC]'s\b|\b[ABC] (?:and|rear-ends|hits|is)\b|\b(?:into|hits|and) [ABC]\b/.test(q.q),
      tm=q.q.match(/\b[Cc]ar ([ABC])(?:'s driver)? is:?\s*$/)||q.q.match(/\b([ABC])'s driver\b/)||q.q.match(/\bdrives ([ABC])\b/);
    if(pc.length)ok=lettered?!!tm&&pc.length===1&&f[tm[1]]===pc[0]:pc.every(v=>vals.includes(v));   // "100% at fault", "Not at fault": a share this rule gives
    else{const o=fdrOne(q);ok=!!o&&sameRule(o.s,sk.s)}}   // a worded key: only when the source cites this one rule
  if(!ok)return null;const pair=PAIR[sk.s]&&SKETCH(PAIR[sk.s]);
  return {kind:"fdr",sk,pair,bar}}

const PARSERS=[coins,fault,share,equity,refund,burden,fdrq];
function parse(q){if(!q||!q.q||!q.o)return null;for(const f of PARSERS){try{const r=f(q);if(r)return r}catch(e){}}return null}

/* ---------- drawing ---------- */
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const CH=6.6;   // average width of one character at 12.5 px, in SVG units
const wrap=(s,w)=>{const max=Math.max(10,Math.floor(w/CH)),out=[];let line="";String(s).split(" ").forEach(word=>{if(line&&(line+" "+word).length>max){out.push(line);line=word}else line=line?line+" "+word:word});if(line)out.push(line);return out};
const fits=s=>String(s).length*7.2+10;   // room a bar label needs, bold 12 px
const tx=(x,y,s,c="pt",a="start")=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${esc(s)}</text>`;
const rect=(x,y,w,h,c)=>w>0?`<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(0,w).toFixed(1)}" height="${h}" rx="3" class="${c}"/>`:"";
function svg(h,body,label){return `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`}
/* a little canvas: lines of text that wrap, bars, and legend rows with a colour square */
function canvas(){const c={y:2,b:"",
  line(s,cls="pt"){wrap(s,W).forEach(l=>{c.y+=15;c.b+=tx(0,c.y,l,cls)});c.y+=4;return c},
  key(sw,s,cls="pt"){const ls=wrap(s,W-18);c.b+=rect(0,c.y+4,12,12,sw);ls.forEach(l=>{c.y+=15;c.b+=tx(18,c.y,l,cls)});c.y+=5;return c},
  bar(w,h,cls){c.b+=rect(0,c.y,w,h,cls);c.y+=h+6;return c},
  gap(n){c.y+=n;return c},
  done(label){return svg(c.y+4,c.b,label)}};return c}

function drawCoins(d){const c=canvas(),sc=W/d.V;
  c.line(`${d.rebuild?"Rebuild cost":"Value"}: ${fmt(d.V)}`).bar(d.V*sc,14,"pv");
  c.line(`Required: ${fmt(d.V)} × ${Math.round(d.p*100)} ÷ 100 = ${fmt(d.R)}`).bar(d.R*sc,14,"pr");
  if(d.need)return c.line(`Least to carry with no penalty: ${fmt(d.R)}`,"pt pb").done("Co-insurance: the required amount");
  const ok=d.C>=d.R-0.5;c.line(`Carried: ${fmt(d.C)} (${ok?"enough":"short"})`).bar(d.C*sc,14,ok?"pok":"pc").gap(4);
  if(d.full){c.line(`Carried is at least the required amount: no penalty. Loss ${fmt(d.L)}:`,"pt pb");
    const pw=(d.L-d.D)/d.L*W;c.b+=rect(0,c.y,pw,22,"ppaid")+rect(pw,c.y,W-pw,22,"pded");c.gap(30);
    c.key("ppaid",`Insurer pays ${fmt(d.paid)}${d.D?`: the loss less the ${fmt(d.D)} deductible`:": the whole loss"}`);
    if(d.D)c.key("pded",`Deductible: ${fmt(d.D)}`);
    return c.done("Co-insurance met: the loss is paid in full")}
  const g=gcd(Math.round(d.C),Math.round(d.R)),n=Math.round(d.C)/g,den=Math.round(d.R)/g,pieces=den<=12;
  c.line(`Part paid: ${fmt(d.C)} ÷ ${fmt(d.R)}${pieces?` = ${n}/${den}`:""}.`,"pt pb");
  c.line(pieces?`The ${fmt(d.L)} loss in ${den} pieces of ${fmt(d.L/den)}:`:`The ${fmt(d.L)} loss:`);
  if(pieces){const pw=W/den;for(let k=0;k<den;k++){c.b+=rect(k*pw+1,c.y,pw-2,24,k<n?"ppaid":"pgrey");
    const lab=fmt(d.L/den).replace(/,000$/,"k");if(pw>=fits(lab))c.b+=tx(k*pw+pw/2,c.y+16,lab,k<n?"pin":"pin2","middle")}}
  else{const pw=d.C/d.R*W;c.b+=rect(0,c.y,pw,24,"ppaid")+rect(pw,c.y,W-pw,24,"pgrey")}
  c.gap(32);const insurer=d.C/d.R*d.L;
  c.key("ppaid",`Insurer's part: ${fmt(insurer)}${d.D&&d.after&&!d.cap?`, less the ${fmt(d.D)} deductible = ${fmt(d.paid)}`:""}`);
  c.key("pgrey",`Penalty, the owner pays: ${fmt(d.L-insurer)}`);
  if(d.cap)c.line(`But never more than the limit: paid ${fmt(d.C)}`,"pt pb");
  if(d.D&&!d.after)c.line(`Here the ${fmt(d.D)} deductible comes off the loss first: paid ${fmt(d.paid)}`);
  return c.done(`Co-insurance with this question's numbers: insurer pays ${fmt(d.paid)}`)}

function drawShare(d){const c=canvas(),[A,B]=d.lim,wa=A.v/d.tot*W;
  const split=()=>{c.b+=rect(0,c.y,wa-1,22,"ppaid")+rect(wa+1,c.y,W-wa-1,22,"pr");
    const la=`${A.n}: ${Math.round(A.v/d.tot*100)}%`,lb=`${B.n}: ${Math.round(B.v/d.tot*100)}%`;if(wa>=fits(la))c.b+=tx(wa/2,c.y+15,la,"pin","middle");if(W-wa>=fits(lb))c.b+=tx(wa+(W-wa)/2,c.y+15,lb,"pin2","middle");c.gap(30)};
  c.line(`Limits: ${A.n} ${fmt(A.v)} + ${B.n} ${fmt(B.v)} = ${fmt(d.tot)}`,"pt pb");split();
  c.line(d.mode==="loss"?`The ${fmt(d.base)} loss is split the same way:`:`They split the highest limit, ${fmt(d.base)}, the same way:`,"pt pb");split();
  c.key("ppaid",`${A.n} pays ${fmt(A.v/d.tot*d.base)}`,d.ask===A.n?"pt pb":"pt");
  c.key("pr",`${B.n} pays ${fmt(B.v/d.tot*d.base)}`,d.ask===B.n?"pt pb":"pt");
  return c.done("Split by limits")}

// task 458: one simple calculation at a time, each with its result: the part, its deductible at the same %, then what is paid
const sum3=(L,p,D,paid)=>`${fmt(L)} × ${p} ÷ 100 = ${fmt(L*p/100)}${D?`. Deductible: ${fmt(D)} × ${p} ÷ 100 = ${fmt(D*p/100)}. Paid: ${fmt(L*p/100)} − ${fmt(D*p/100)} = ${fmt(paid)}`:""}`;
function drawFault(d){const c=canvas(),F=Math.round(d.f*100),N=100-F,sc=W/d.L;
  c.line(`Damage ${fmt(d.L)}, split by fault: you ${F}%, the other driver ${N}%`,"pt pb");
  // left: the part you didn't cause (DC-PD); right: your at-fault part (Collision). Grey = what you pay.
  const nw=(1-d.f)*W,dcPaid=d.dcpd==null?0:d.dcpd,colPaid=d.col==null?0:d.col;
  const l1=`not at fault ${N}%`,l2=`you ${F}%`;
  if(nw>=fits(l1)-10)c.b+=tx(nw/2,c.y+11,l1,"pt","middle");if(W-nw>=fits(l2)-10)c.b+=tx(nw+(W-nw)/2,c.y+11,l2,"pt","middle");c.gap(16);
  if(d.Dd!=null){c.b+=rect(0,c.y,dcPaid*sc,26,"ppaid")+rect(dcPaid*sc,c.y,nw-dcPaid*sc,26,"pgrey")}else c.b+=rect(0,c.y,nw,26,"pv");
  c.b+=rect(nw,c.y,colPaid*sc,26,"pr")+rect(nw+colPaid*sc,c.y,W-nw-colPaid*sc,26,"pgrey");
  if(nw>0&&nw<W)c.b+=`<line x1="${nw.toFixed(1)}" y1="${c.y-3}" x2="${nw.toFixed(1)}" y2="${c.y+29}" class="psep"/>`;c.gap(34);
  if(d.Dd!=null)c.key("ppaid",`DC-PD pays the ${N}% you didn't cause: ${sum3(d.L,N,d.Dd,d.dcpd)}`).line("DC-PD: in Ontario, with another insured car (OAP 1, 6.1)");
  if(d.Dc!=null&&F>0)c.key("pr",`Collision pays your ${F}%: ${sum3(d.L,F,d.Dc,d.col)}`);
  const parts=[];if(d.Dd)parts.push(fmt(d.Dd*N/100));if(F>0)parts.push(d.Dc!=null?(d.Dc?fmt(d.Dc*F/100):""):`your whole ${F}%, ${fmt(d.f*d.L)}, with no Collision`);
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

const split=sk=>Object.keys(sk.f).map(k=>`${k} ${sk.f[k]}%`).join(", ");
function drawFdr(d){const cell=(sk,mine)=>`<div class="pfc${mine?" mine":""}">${sk.svg}<p><b>s. ${esc(sk.s)}${mine&&d.pair?" (this question)":""}</b>: ${esc(sk.t)}. ${esc(split(sk))}.</p></div>`;
  return `<div class="pfdr${d.pair?" two":""}">${cell(d.sk,true)}${d.pair?cell(d.pair,false):""}</div>`+(d.bar?drawFault(d.bar):"")}
const DRAW={coins:drawCoins,share:drawShare,fault:drawFault,equity:drawEquity,refund:drawRefund,burden:drawBurden,fdr:drawFdr};
function picture(q){const d=parse(q);return d?DRAW[d.kind](d):""}

const css=`.qpic{margin:12px 0 0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.qpic svg{width:100%;max-width:440px;height:auto;display:block}
.qpic .pt{font:500 12.5px var(--body,system-ui,sans-serif);fill:var(--ink)} .qpic .pb{font-weight:700}
.qpic .pin{font:700 12px var(--body,system-ui,sans-serif);fill:var(--paper)} .qpic .pin2{font:700 12px var(--body,system-ui,sans-serif);fill:var(--ink)}
.qpic .pv{fill:none;stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 3} .qpic .pr{fill:color-mix(in srgb,var(--accent) 30%,transparent)}
.qpic .pc{fill:color-mix(in srgb,var(--bad) 55%,transparent)} .qpic .pok{fill:var(--ok)}
.qpic .ppaid{fill:var(--accent)} .qpic .pgrey{fill:color-mix(in srgb,var(--muted) 40%,transparent)} .qpic .pded{fill:var(--ink)}
.qpic .psep{stroke:var(--ink);stroke-width:2} .qpic .pbox{fill:none;stroke:var(--accent);stroke-width:1.5} .qpic .pbox2{fill:none;stroke:var(--muted);stroke-width:1.5}
.qpic .pfdr{display:grid;grid-template-columns:1fr;gap:10px;margin-bottom:8px} .qpic .pfdr p{margin:4px 0 0;font-size:14px;line-height:1.35}
@media (min-width:640px){.qpic .pfdr.two{grid-template-columns:1fr 1fr}} .qpic .pfc.mine p b{color:var(--accent)}
.qhelp{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin-left:6px;padding:0;border-radius:50%;border:1.5px solid var(--accent);background:var(--card);color:var(--accent);font:700 14px/1 var(--body,system-ui,sans-serif);cursor:pointer;vertical-align:middle} .qhelp::before{content:"?"}
.qhelp[aria-expanded=true]{background:var(--accent);color:var(--paper)} @media (pointer:coarse){.qhelp{width:30px;height:30px}}
.qinl{display:block;box-sizing:border-box;width:100%;margin:10px 0 12px;padding:10px 12px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:12px}
.qinl .qinlhd{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;font-size:15px}
.qinl .qpopx{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:8px;padding:6px 14px;min-height:44px;font:600 14px var(--body,system-ui,sans-serif);cursor:pointer}
.qinl{scroll-margin-top:110px} .qinl .qpic,.qinl .qfig{margin:0} .qinl .qpic{border:0;padding:0;background:none} .qinl .sp{margin-top:6px;border:0;padding:0;background:none}
.qpic figcaption{font-size:14px;color:var(--muted);margin-top:4px} .qpic.qsteps{padding:10px 10px 8px}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const CAP={burden:"",fdr:"The crash of the rule this question's source cites (Reg. 668). The Reg. says its diagrams only illustrate the rules (s. 2 (2))."};
/* task 179: the picture as numbered steps (Back / Next step, steps.js). First the typed parsers above (their numbers checked against
   the key), then the step data written per question (mathsteps.js: math; procsteps.js: who does what, by when), then a calendar for
   a deadline question. pick: the option the student chose; a wrong pick gets its one grey line when the step data has one. */
function stepsEl(q,pick){const S=window.STEPS;if(!S||!q||!q.q)return null;
  const id=typeof qid==="function"?qid(q.q):"",po=pick!=null&&pick!==q.a?q.o[pick]:null,M=window.MATHSTEPS&&MATHSTEPS[id],P=window.PROCSTEPS&&PROCSTEPS[id];
  const tidy=w=>{w=String(w).trim();return w.charAt(0).toUpperCase()+w.slice(1)+(/[.!?]$/.test(w)?"":".")};
  const d=parse(q);if(d){const w=po&&M&&M.wrongWhy&&M.wrongWhy[po];if(po&&d.kind==="fdr"&&d.pair)d.pkPair=Object.keys(d.pair.f).map(k=>`${k} ${d.pair.f[k]}%`).join(", ")===po.replace(/\s+/g," ").trim();
    const e=S.typed(d,q,w?`Your pick, ${po}: ${tidy(w)}`:S.pickSeg?S.pickSeg(q,po):null);if(e)return [d.kind,e]}   // task 374e: else the question's own why-not line
  if(M){const e=S.fromData(M,po);if(e)return ["steps",e]}
  if(P){const e=S.fromProcess(P,po,q);if(e)return ["process",e]}
  const c=S.calParse(q);if(c){if(c.np&&po)c.npPk=S.npPick(po);const e=S.typed(c,q,c.np&&po?S.npWhy(q,po):null);if(e)return ["cal",e]}
  const np=S.npParse&&S.npParse(q,po);if(np){const e=S.typed(np,q,po?S.npWhy(q,po):null);if(e)return ["np",e]}   // task 360: 1st, 2nd, 3rd missed payment (OAP 1 1.7.3, 1.7.4)
  const ch=S.chainParse&&S.chainParse(q);if(ch){const e=S.typed(ch,q,null);if(e)return ["chain",e]}
  const k=S.concept&&S.concept(q,po);if(k)return k;   // concepts.js: a principle with no numbers (E&O, ACV, claims-made…)
  return null}
CAP.steps="Each step uses this question's own numbers.";CAP.chain="The chain is this question's own words.";["eo","eo-pro","acv","occ","agent","neg","hazard","perils","faith","material","interest","indemnity","subro","rate","vicarious","reins","binder"].forEach(k=>CAP[k]="From the site's glossary and this question's explanation.");["home","oap","cgl","bizprop","rules"].forEach(k=>CAP[k]="The boxes and their words are the site's glossary.");CAP["sabs-lim"]="From the SABS lines on the Laws page (s. 18).";CAP.mv="From the site's glossary (Building; RC vs ACV).";CAP.conduct="From the checked conduct lines: RIBO's exam book (Reg. 991, the RIB Act, By-Law No. 3, OAP 1). By-Laws are paraphrased.";CAP.ab="From the checked accident benefits lines: the SABS (O. Reg. 34/10), FSRA's July 2026 Q&A, and OAP 1.";[].forEach(k=>CAP[k]="From the site's glossary and this question's explanation.");CAP.process="Each step comes from this question's explanation and its source.";["hitrun","lender","homebiz","friendcar","garage","excl722","drivers"].forEach(k=>CAP[k]="From this question's checked explanation.");   /* task 374 */CAP.cal="The days are counted from this question's own facts.";
/* task 263: a DC-PD / Collision fault-split sum gets the one-bar picture (dcpd.js) in place of the numbered steps: the same figure under the
   answer and in the "?" panel. dcpd.js takes it only when the sum it works out from the question's own numbers is the key. A fault rule the source
   cites keeps its crash above the picture, with its caption. */
function dcpdFig(q,pick){const X=window.DCPD,c=X&&X.ofQ?X.ofQ(q):null;if(!c)return null;const p0=parse(q),one=p0&&p0.kind==="fdr"?null:fdrOne(q),fx=p0&&p0.kind==="fdr"?p0:one?{sk:one,pair:null}:null;
  const f=document.createElement("figure");f.className="qpic qdx";f.dataset.kind="dcpd";f.setAttribute("data-noabbr","");
  {const sl=pick!=null&&X.slip?X.slip(q,pick,c):null;if(sl)f.appendChild(sl)}   // task 323: a wrong pick that is a known mistake: one small "Your answer" step first, right under the explanation
  if(fx){f.dataset.fdr=fx.sk.s;f.insertAdjacentHTML("beforeend",drawFdr({sk:fx.sk,pair:fx.pair,bar:null}))}
  f.appendChild(X.el(c));if(fx){const cp=document.createElement("figcaption");cp.textContent=CAP.fdr;f.appendChild(cp)}return f}
/* task 358: a question on placing with an unlicensed insurer gets "See the map" (quarters.js) under its picture, or as its only picture */
function withMap(f,q){const U=window.QUARTERS;if(!U||!U.isUnlic(q))return f;
  if(!f){f=document.createElement("figure");f.className="qpic";f.dataset.kind="unlic-map";f.setAttribute("data-noabbr","")}
  f.appendChild(U.mapLink());return f}
function figure(q,pick){const dx=dcpdFig(q,pick);if(dx)return dx;const pm=window.PENMAP&&PENMAP.fig&&(q.pm||!stepsEl(q,pick)&&!parse(q))?PENMAP.fig(q,pick):null;if(pm)return pm;return withMap(figure0(q,pick),q)}   // task 359: fines and jail under the RIB Act, two roads on one map; pm:"" keeps its own picture if it has one; task 358: "See the map" on unlicensed-insurer questions
function figure0(q,pick){const sp=stepsEl(q,pick),d=sp?null:parse(q);if(!sp&&!d)return null;const kind=sp?sp[0]:d.kind,pd=d||parse(q);
  const f=document.createElement("figure");f.className="qpic";f.dataset.kind=kind;f.setAttribute("data-noabbr","");
  const cap=kind in CAP?CAP[kind]+(pd&&pd.bar?" The bar uses this question's numbers.":""):"The picture uses this question's numbers.";
  const fx=sp&&sp[0]==="steps"?fdrOne(q):null;   // task 199: a math picture whose source cites one fault rule shows that rule's crash first
  if(sp){f.classList.add("qsteps");if(fx){f.dataset.fdr=fx.s;f.insertAdjacentHTML("beforeend",drawFdr({sk:fx,pair:null,bar:null}))}f.appendChild(sp[1]);
    const why=/ ÷ 100\b/.test(sp[1].textContent)?" The exam calculator has no % key: 75% of a number is × 75 ÷ 100.":"",c2=(fx?CAP.fdr+" "+cap:cap)+why;   // task 458
    if(c2){const c=document.createElement("figcaption");c.textContent=c2;f.appendChild(c)}}
  else f.innerHTML=DRAW[d.kind](d)+(cap?`<figcaption>${esc(cap)}</figcaption>`:"");
  return f}
// the option the student picked: Practice marks it .wrong; a mock result says "Your answer: …" (only when it was wrong)
function pickOf(host,q){const c=host.closest(".qcard");if(c){const b=c.querySelector(".opt.wrong");return b?+b.dataset.oi:null}
  const m=host.closest("details.miss"),y=m&&m.querySelector("summary .yours");if(y&&!y.hidden&&!m.dataset.was){const k=q.o.indexOf(y.textContent.replace(/^Your answer: /,""));return k>=0?k:null}
  return null}
// task 413: ⧉ and ☆ (open in the side panel, pin) on the picture and on Practice's explanation, drawn again from the question when opened
function tools(host,q){if(!window.SIDE||!SIDE.tools)return;const f=host.querySelector(":scope > .qpic");if(f)SIDE.tools(f,q,"pic");
  const ex=host.matches(".fb")?host.querySelector(":scope > .explain"):null;if(ex)SIDE.tools(ex,q,"why")}
function place(host,q){if(!host||host.querySelector(":scope > .qpic"))return;const f=figure(q,pickOf(host,q));if(!f)return;
  const before=host.querySelector(":scope > .think")||host.querySelector(":scope > .qxpl")||host.querySelector(":scope > .nextrow");if(before)host.insertBefore(f,before);else host.appendChild(f)}

/* ---------- the "?" after the question text: its picture, full width, right under the question (task 261) ----------
   Added only where XPL.qlink runs: after an answer in Practice and in mock results, never while a timed mock runs. The panel is part of the
   page: it pushes the answers down and covers nothing. The picture already placed lower in the answer moves up into it while it is open
   (one copy on the page) and plays from its first step; Close (or the "?" again) puts it back. */
function helpNode(q){const f=figure(q);if(f)return f;
  const r=typeof ruleFor==="function"&&typeof cloneFig==="function"?ruleFor(q):null;if(!r)return null;const fig=cloneFig(r[1]);if(!fig)return null;
  const box=document.createElement("div");box.className="qfig";const h=document.createElement("h4");h.className="figt";h.textContent=r[1];box.appendChild(h);box.appendChild(fig);return box}
let pop=null,popBtn=null,moved=null,nPop=0;
function closePop(){if(moved){if(moved.mark.parentNode)moved.mark.replaceWith(moved.node);moved=null}if(pop)pop.remove();if(popBtn)popBtn.setAttribute("aria-expanded","false");pop=popBtn=null}
function openPop(btn,q){closePop();const miss=btn.closest("details.miss"),card=btn.closest(".qcard")||miss;if(!card)return;
  const placed=[...card.querySelectorAll(".qpic")].find(f=>!f.closest(".qinl"));let node=placed||helpNode(q);if(!node)return;
  if(placed){const mark=document.createComment("qpic");placed.replaceWith(mark);moved={node:placed,mark}}
  pop=document.createElement("section");pop.className="qinl";pop.id="qinl"+(++nPop);pop.setAttribute("aria-label","Picture for this question");
  pop.innerHTML='<div class="qinlhd"><b>Picture for this question</b><button type="button" class="qpopx">Close</button></div>';pop.appendChild(node);
  if(miss){miss.open=true;const mb=miss.querySelector(".mbody");mb.insertBefore(pop,mb.firstChild)}
  else{const tx=card.querySelector(".qtext");tx.after(pop)}
  popBtn=btn;btn.setAttribute("aria-expanded","true");btn.setAttribute("aria-controls",pop.id);
  pop.querySelector(".qpopx").onclick=()=>{const b=popBtn;closePop();if(b)b.focus({preventScroll:true})};
  pop.querySelectorAll(".sp").forEach(x=>{if(x.STEP&&x.STEP.play&&!x.classList.contains("all"))x.STEP.play()});
  // task 275: never under the sticky tab bar: the question's first line (or, if the question is long, the panel's own title and Close) sits just below it
  const nav=document.querySelector("nav.tabs"),nb=nav&&/sticky|fixed/.test(getComputedStyle(nav).position)?Math.max(0,nav.getBoundingClientRect().bottom):0;
  const r=pop.getBoundingClientRect(),lead=miss?miss.querySelector("summary"):card.querySelector(".qtext"),lt=lead?lead.getBoundingClientRect().top:r.top;
  const top=r.top-lt<innerHeight*.4?lt:r.top;
  if(r.top<nb+4||r.top>innerHeight*.7)scrollBy({top:top-nb-8,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
addEventListener("hashchange",closePop);
function helpBtn(host,q){const tx=host.closest(".qcard")&&host.closest(".qcard").querySelector(".qtext")||host.closest("details.miss")&&host.closest("details.miss").querySelector(".mq");
  if(!tx||host.closest("#mockUI")||tx.querySelector(".qhelp")||!helpNode(q))return;
  const b=document.createElement("button");b.type="button";b.className="qhelp";   // the "?" comes from CSS, so the question's own text stays the same for everything that reads it
  b.setAttribute("aria-label","Show a picture for this question");b.setAttribute("aria-expanded","false");
  b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(popBtn===b)closePop();else openPop(b,q)});
  tx.appendChild(b)}

if(window.XPL&&XPL.qlink){const orig=XPL.qlink;XPL.qlink=function(host,q){const r=orig.apply(this,arguments);try{place(host,q)}catch(e){}try{tools(host,q)}catch(e){}try{helpBtn(host,q)}catch(e){}return r}}
// a rule's crash for cite popups and the law pane (cites.js): picForCite("reg668","10 (5)") gives an SVG string, or null
function forCite(doc,sec){if(doc!=="reg668")return null;const sk=SKETCH(String(sec||""));if(!sk)return null;return sk.ill?sk.svg+`<p class="citeill">${sk.ill.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</p>`:sk.svg}
window.picForCite=forCite;
window.PICS={parse,picture,place,figure,steps:stepsEl,forCite,help:helpNode};
})();
