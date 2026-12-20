/* Fault Determination Rules, R.R.O. 1990, Reg. 668 (Insurance Act): every rule drawn as a small animated crash.
   Text: the e-Laws consolidation (current to Nov 27, 2026). A and B are always the cars the rule itself names.
   Parts of the page: a zoomable map, a "Remember" strip, a rule browser (sections 1 to 20, in the Reg.'s order),
   a "Guess the fault" game, two step-by-step explainers (ss. 4 and 20) and practice questions. */
(function(){
"use strict";
if(!window.LAWS)return;
const P="lw-fdr-",NS="http://www.w3.org/2000/svg";
const SRC={t:"Fault Determination Rules, R.R.O. 1990, Reg. 668 (e-Laws, current to Nov 27, 2026)",u:"https://www.ontario.ca/laws/regulation/900668"};
const RM=()=>{const x=window.XPL&&window.XPL.reducedMotion;return x?x.matches:matchMedia("(prefers-reduced-motion: reduce)").matches};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const r1=v=>Math.round(v*10)/10;
const COL={A:"var(--c-com)",B:"var(--c-hab)",C:"var(--c-auto)",X:"var(--muted)"};

/* ================= road pieces: every picture is 360 x 240 ================= */
const G=`<rect width="360" height="240" class="${P}gr"/>`;
const rc=(x,y,w,h,c="rd")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${P}${c}"/>`;
const ln=(x1,y1,x2,y2,c)=>`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${P}${c}"/>`;
function spans(g,a,b){const o=[];let x=a;(g||[]).slice().sort((p,q)=>p[0]-q[0]).forEach(([p,q])=>{if(p>x)o.push([x,p]);x=Math.max(x,q)});if(x<b)o.push([x,b]);return o}
const eH=(y,g,a=0,b=360)=>spans(g,a,b).map(([p,q])=>ln(p,y,q,y,"edge")).join("");
const eV=(x,g,a=0,b=240)=>spans(g,a,b).map(([p,q])=>ln(x,p,x,q,"edge")).join("");
const dH=(y,g,a=0,b=360)=>spans(g,a,b).map(([p,q])=>ln(p,y,q,y,"dash")).join("");
const cH=(y,g,a=0,b=360)=>spans(g,a,b).map(([p,q])=>ln(p,y-1.8,q,y-1.8,"cl")+ln(p,y+1.8,q,y+1.8,"cl")).join("");
const cV=(x,g,a=0,b=240)=>spans(g,a,b).map(([p,q])=>ln(x-1.8,p,x-1.8,q,"cl")+ln(x+1.8,p,x+1.8,q,"cl")).join("");
const lab=(x,y,s,o={})=>`<text x="${x}" y="${y}" class="${P}lab${o.c?" "+P+o.c:""}" font-size="${o.z||11}" text-anchor="${o.a||"middle"}"${o.r?` transform="rotate(${o.r} ${x} ${y})"`:""}>${esc(s)}</text>`;
const qm=(x,y)=>`<text x="${x}" y="${y}" class="${P}q" text-anchor="middle">?</text>`;
// two-way road across the picture: westbound lane 84-120 (cars at y 102), eastbound lane 120-156 (cars at y 138)
const R2=(o={})=>rc(0,84,360,72)+eH(84,o.top)+eH(156,o.bot)+cH(120,o.mid);
// one-way road with n lanes from y0, lanes 36 wide
function ONE(n,y0=84){let s=rc(0,y0,360,36*n)+eH(y0)+eH(y0+36*n);for(let i=1;i<n;i++)s+=dH(y0+36*i);return s}
// parking places along the bottom curb (156 to 178)
const PARK=ticks=>rc(0,156,360,22)+ln(0,156,360,156,"stall")+ln(0,178,360,178,"edge")+ticks.map(x=>ln(x,156,x,178,"stall")).join("");
const sideUp=x0=>rc(x0,0,72,84)+eV(x0,[],0,84)+eV(x0+72,[],0,84)+cV(x0+36,[],0,84);
const sideDown=x0=>rc(x0,156,72,84)+eV(x0,[],156,240)+eV(x0+72,[],156,240)+cV(x0+36,[],156,240);
const drive=(x0,y0,y1)=>rc(x0,y0,36,y1-y0)+eV(x0,[],y0,y1)+eV(x0+36,[],y0,y1);
const house=(x,y)=>`<path d="M${x-15} ${y+11}V${y-2}L${x} ${y-15}L${x+15} ${y-2}V${y+11}Z" class="${P}house"/>`;
const tree=(x,y)=>`<circle cx="${x}" cy="${y}" r="11" class="${P}tree"/>`;
// signs
function stop(x,y,all){const p=[];for(let i=0;i<8;i++){const a=(22.5+45*i)*Math.PI/180;p.push(r1(x+11*Math.cos(a))+","+r1(y+11*Math.sin(a)))}
  return `<polygon points="${p.join(" ")}" class="${P}stop"/><text x="${x}" y="${y+2.3}" class="${P}stopt" text-anchor="middle">STOP</text>`+
   (all?`<rect x="${x-13}" y="${y+12}" width="26" height="9" rx="1.5" class="${P}plate"/><text x="${x}" y="${y+18.6}" class="${P}platet" text-anchor="middle">ALL-WAY</text>`:"")}
function light(x,y,st){const on=c=>st===c?` ${P}l${c}`:"";
  return `<rect x="${x-6}" y="${y-15}" width="12" height="30" rx="3" class="${P}lh"/><circle cx="${x}" cy="${y-8}" r="3.4" class="${P}loff${on("r")}"/><circle cx="${x}" cy="${y}" r="3.4" class="${P}loff"/><circle cx="${x}" cy="${y+8}" r="3.4" class="${P}loff${on("g")}"/>`+
   (st==="off"?ln(x-9,y-18,x+9,y+18,"xline"):"")}
const dne=(x,y)=>`<circle cx="${x}" cy="${y}" r="11" class="${P}stop"/><rect x="${x-7}" y="${y-2}" width="14" height="4" class="${P}white"/>`;
const nopass=(x,y)=>`<rect x="${x-19}" y="${y-12}" width="38" height="24" rx="2" class="${P}sign"/><text x="${x}" y="${y-1.5}" class="${P}signt" text-anchor="middle">DO NOT</text><text x="${x}" y="${y+7.5}" class="${P}signt" text-anchor="middle">PASS</text>`;
const noleft=(x,y)=>`<circle cx="${x}" cy="${y}" r="11" class="${P}ring"/><path d="M${x+3} ${y+7}V${y-1}H${x-3}" class="${P}arrowk"/><path d="M${x-7} ${y-1}L${x-2.5} ${y-5}V${y+3}Z" class="${P}arrowkf"/>`+ln(x-7.5,y-7.5,x+7.5,y+7.5,"xline");
const nostop=(x,y)=>`<circle cx="${x}" cy="${y}" r="11" class="${P}ring"/>`+ln(x-7,y-7,x+7,y+7,"xline")+ln(x-7,y+7,x+7,y-7,"xline");
const officer=(x,y)=>`<circle cx="${x}" cy="${y}" r="8" class="${P}cop"/><line x1="${x+5}" y1="${y-3}" x2="${x+5}" y2="${y-17}" class="${P}copa"/><circle cx="${x+5}" cy="${y-19}" r="3.2" class="${P}cop"/>`;
// cross intersection: horizontal road 84-156, vertical road 144-216. Approaches: E = from the west (eastbound),
// N = from the south (northbound), W = from the east, S = from the north. sl: stop lines; sg: {E:"stop"|"all"|"r"|"g"|"off"|"q"}
const SIGN={E:[130,170],N:[230,170],W:[230,70],S:[130,70]};
function X(o={}){let s=G+rc(0,84,360,72)+rc(144,0,72,240)+eH(84,[[144,216]])+eH(156,[[144,216]])+eV(144,[[84,156]])+eV(216,[[84,156]])+cH(120,[[144,216]])+cV(180,[[84,156]]);
  const SL={E:[140,122,140,156],N:[182,160,216,160],W:[220,84,220,118],S:[144,80,178,80]};
  Object.keys(o.sg||{}).forEach(k=>{const v=o.sg[k],[x,y]=SIGN[k];s+=ln(...SL[k],"sl");
    s+=v==="stop"?stop(x,y):v==="all"?stop(x,y,1):v==="q"?light(x,y,"none")+qm(x+(k==="E"||k==="S"?-20:20),y+8):light(x,y,v)});
  return s}

/* ================= cars and motion ================= */
function prep(pts){const p=pts.filter((q,i)=>!i||Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1])>.01),L=[0];
  for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{pts:p,L,len:L[L.length-1]}}
function at(Pp,f){const d=f*Pp.len,L=Pp.L,p=Pp.pts;let i=0;while(i<L.length-2&&L[i+1]<d)i++;
  const sl=(L[i+1]-L[i])||1,k=Math.min(1,Math.max(0,(d-L[i])/sl)),a=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0])*180/Math.PI;
  return{x:p[i][0]+(p[i+1][0]-p[i][0])*k,y:p[i][1]+(p[i+1][1]-p[i][1])*k,a}}
const arc=(cx,cy,r,a0,a1,n=10)=>{const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([r1(cx+r*Math.cos(a)),r1(cy+r*Math.sin(a))])}return o};
const cat=(...l)=>[].concat(...l);
// car("A", points, {t:[start,end] share of the film, segs:[[t0,t1,points],...], h: heading if it never moves, rev: backing up,
//   b:[dx,dy] where its fault badge sits, bl: badge lines, door:[t0,t1] a door opens,
//   pin: its fault tag stays at b unless that covers a car, star or sign, stop: the car is parked, stopped or standing (hazard lights blink at its four corners), mv: the car is moving (a motion trail behind it)})
function car(id,pts,o={}){const c={id,col:COL[id[0]],lab:id[0]==="X"?"":id,rev:!!o.rev,h:o.h||0,b:o.b||[0,-34],bl:o.bl,door:o.door,s:o.s||CS,stop:!!o.stop,mv:!!o.mv,pin:!!o.pin};
  const segs=o.segs||(pts.length>1?[[...(o.t||[0,1]),pts]]:[]);c.segs=segs.map(([t0,t1,p])=>({t0,t1,P:prep(p)}));c.at=pts[0];return c}
function pose(c,t){if(!c.segs.length)return{x:c.at[0],y:c.at[1],a:c.h};let q=null;
  for(const s of c.segs){if(t<s.t0){if(!q)q=at(s.P,0);break}if(t<=s.t1){q=at(s.P,s.t1>s.t0?(t-s.t0)/(s.t1-s.t0):1);break}q=at(s.P,1)}
  return{x:q.x,y:q.y,a:q.a+(c.rev?180:0)}}
// task 351: cars are drawn 1.2 times bigger (the chain scenes 1.5), and the windows sit at the two ends so the letter's badge
// (a white disc with a dark ring and a dark bold letter, the same in light and dark mode) fits between them on the roof.
// c.lx: where along the roof the badge sits (LB.x, or LB.back / LB.front when that keeps it off a crash star: the window under it is left out);
// c.off: the badge sits just off the car instead (letterSpots, below).
const CS=1.2,LB={x:-1.5,back:-6,front:5,r:10.5};
const body=c=>{const lx=c.lx==null||c.off?LB.x:c.lx;return `<rect x="-16" y="-8.5" width="32" height="17" rx="4.5" fill="${c.col}" class="${P}body"/>`+(lx>0?"":`<rect x="10.5" y="-6.4" width="2" height="12.8" rx="1" class="${P}gl"/>`)+(lx<-4?"":`<rect x="-15.2" y="-5.6" width="1.9" height="11.2" rx=".9" class="${P}gl ${P}gl2"/>`)+`<circle cx="14.4" cy="-5.2" r="1.7" class="${P}lamp"/><circle cx="14.4" cy="5.2" r="1.7" class="${P}lamp"/>`+
  (c.door?`<rect x="-12" y="-1.4" width="12" height="2.8" rx="1" fill="${c.col}" class="${P}door" transform="translate(5 -8.5)"/>`:"")+
  (c.stop?`<g class="${P}hz">${HZ.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" class="${P}hzg"/><circle cx="${x}" cy="${y}" r="2.1" class="${P}hzl"/>`).join("")}</g>`:"")+
  (c.mv?`<g class="${P}trl" stroke="${c.col}">${TRAIL.map(([x1,x2,y])=>`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>`).join("")}</g>`:"")};
// task 357: a stopped car's hazard lights (its four corners) and a moving car's motion trail (three speed lines behind its rear), in the car's own units
const HZ=[[14.6,-6.3],[14.6,6.3],[-14.6,-6.3],[-14.6,6.3]],TRAIL=[[-21,-37,-5.5],[-21,-31,0],[-21,-37,5.5]];
// the trail's box in the picture, at the last frame (the fault tags and off-car letters keep clear of it)
function trailBox(c){const p=pose(c,1),a=p.a*Math.PI/180,pts=[[-37,-6],[-37,6],[-22,-6],[-22,6]].map(([x,y])=>[p.x+c.s*(x*Math.cos(a)-y*Math.sin(a)),p.y+c.s*(x*Math.sin(a)+y*Math.cos(a))]);
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);return{h:1,x1:Math.min(...xs),x2:Math.max(...xs),y1:Math.min(...ys),y2:Math.max(...ys)}}
// the letter's badge, upright, on the roof whatever way the car points (a: heading in degrees)
const lbXY=(a,lx=LB.x)=>{const r=a*Math.PI/180;return [r1(lx*Math.cos(r)),r1(lx*Math.sin(r))]};
const letter=(lab,a=0,lx)=>{const [x,y]=lbXY(a,lx);return lab?`<circle cx="${x}" cy="${y}" r="${LB.r}" class="${P}cb"/><text x="${x}" y="${r1(y+5.4)}" class="${P}ct" text-anchor="middle">${lab}</text>`:""};
// a parked car drawn once, no motion (for the cards)
const still=(id,x,y,a=0)=>{const c={id,col:COL[id[0]],lab:id[0]==="X"?"":id};
  return `<g transform="translate(${x} ${y})${c.lab?` scale(${CS})`:""}"><g transform="rotate(${a})">${body(c)}</g>${letter(c.lab,a)}</g>`};
function arrow(pts,col){const n=pts.length,[x2,y2]=pts[n-1];let j=n-2;while(j>0&&Math.hypot(pts[j][0]-x2,pts[j][1]-y2)<2)j--;
  const [x1,y1]=pts[j],a=Math.atan2(y2-y1,x2-x1),u=Math.cos(a),v=Math.sin(a),f=x=>r1(x);
  return `<polyline points="${pts.map(p=>f(p[0])+","+f(p[1])).join(" ")}" class="${P}arr" stroke="${col}"/><polygon points="${f(x2+u*7)},${f(y2+v*7)} ${f(x2-u*4-v*6)},${f(y2-v*4+u*6)} ${f(x2-u*4+v*6)},${f(y2-v*4-u*6)}" fill="${col}" class="${P}arrh"/>`}
const STAR="M0 -13L3.6 -4.6L12.5 -6.8L6.4 0L12.5 6.8L3.6 4.6L0 13L-3.6 4.6L-12.5 6.8L-6.4 0L-12.5 -6.8L-3.6 -4.6Z";
const BW=16*.6; // badge font 16px: width per character
// What a badge must not cover, read from the picture's own markup: hard = signs, words, houses; soft = road lines, trees.
function obstacles(svg){const o=[];let m;const num=a=>a.map(Number);
  const re=/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)" class="lw-fdr-(edge|dash|cl|stall|sl|vl)"/g;
  while((m=re.exec(svg))){const [x1,y1,x2,y2]=num(m.slice(1,5));o.push({h:0,x1:Math.min(x1,x2)-1,x2:Math.max(x1,x2)+1,y1:Math.min(y1,y2)-1,y2:Math.max(y1,y2)+1})}
  const tr=/<text x="([\d.-]+)" y="([\d.-]+)" class="lw-fdr-(lab|q)[^"]*"(?: font-size="([\d.]+)")? text-anchor="(\w+)"([^>]*)>([^<]*)<\/text>/g;
  while((m=tr.exec(svg))){if(/rotate/.test(m[6]))continue;const x=+m[1],y=+m[2],z=m[3]==="q"?30:+(m[4]||11),w=m[7].length*z*.56,x1=m[5]==="start"?x:m[5]==="end"?x-w:x-w/2;o.push({h:1,x1,x2:x1+w,y1:y-z*.8,y2:y+z*.25})}
  const cr=/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)" class="lw-fdr-(ring|stop|tree|cop)"/g;
  while((m=cr.exec(svg))){const [x,y,r]=num(m.slice(1,4));o.push({h:m[4]==="tree"?0:1,x1:x-r,x2:x+r,y1:y-r-(m[4]==="cop"?16:0),y2:y+r})}
  const pg=/<polygon points="([^"]+)" class="lw-fdr-stop"/g;
  while((m=pg.exec(svg))){const p=m[1].split(" ").map(v=>v.split(",").map(Number)),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);o.push({h:1,x1:Math.min(...xs),x2:Math.max(...xs),y1:Math.min(...ys),y2:Math.max(...ys)})}
  const rr=/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)" rx="[\d.]+" class="lw-fdr-(sign|lh|plate)"/g;
  while((m=rr.exec(svg))){const [x,y,w,h]=num(m.slice(1,5));o.push({h:1,x1:x,x2:x+w,y1:y,y2:y+h})}
  const hp=/<path d="M([\d.-]+) ([\d.-]+)V[^"]*" class="lw-fdr-house"/g;
  while((m=hp.exec(svg))){const x=+m[1]+15,y=+m[2]-11;o.push({h:1,x1:x-15,x2:x+15,y1:y-15,y2:y+11})}
  return o}
function carBox(c){const p=pose(c,1),a=p.a*Math.PI/180,hw=16*c.s,hh=8.5*c.s,ex=Math.abs(hw*Math.cos(a))+Math.abs(hh*Math.sin(a)),ey=Math.abs(hw*Math.sin(a))+Math.abs(hh*Math.cos(a));
  return{id:c.id,x:p.x,y:p.y,x1:p.x-ex,x2:p.x+ex,y1:p.y-ey,y2:p.y+ey}}
const gapOf=(a,b)=>Math.hypot(Math.max(0,a.x1-b.x2,b.x1-a.x2),Math.max(0,a.y1-b.y2,b.y1-a.y2));
const over=(a,b,pad)=>a.x1<b.x2+pad&&b.x1<a.x2+pad&&a.y1<b.y2+pad&&b.y1<a.y2+pad;
// Each car's fault badge goes where it covers no car, crash mark, sign or word, crosses as few road lines as it can,
// and sits next to its own car (closer to it than to any other car). The car's own b offset is tried first.
// task 357: the tag of the car at fault is stronger (bigger, ringed), a 0% tag is lighter (outlined); w: "s" strong, "w" weak, "" plain.
function tagWeight(f,id,bl){if(bl||!f||f[id]==null)return "";const v=Object.values(f),hi=Math.max(...v);return f[id]===0&&hi>0?"w":f[id]===hi&&Math.min(...v)<hi?"s":""}
const TZ={s:18,w:14,"":16};
function badges(d,f){const cars=d.cars,boxes=cars.map(carBox),obs=obstacles(d.bg+(d.top||"")).concat(cars.filter(c=>c.mv&&c.segs.length).map(trailBox)),hits=(d.hits||[]).map(h=>({x1:h[0]-13,x2:h[0]+13,y1:h[1]-13,y2:h[1]+13})),out=[],
    lets=cars.filter(c=>c.lab).map(c=>{const [x,y,r]=letterAt(c);return{x1:x-r,x2:x+r,y1:y-r,y2:y+r}});
  cars.map((c,i)=>({c,i,lines:c.bl||(f&&f[c.id]!=null?[`${c.id} ${f[c.id]}%`]:null)})).filter(o=>o.lines).sort((a,b)=>b.lines.length-a.lines.length||a.i-b.i).forEach(({c,i,lines})=>{
    const wt=tagWeight(f,c.id,c.bl),z=TZ[wt],me=boxes[i],w=Math.max(...lines.map(l=>l.length))*z*.6+18,h=Math.round(lines.length*z*1.25+8),cand=[[me.x+c.b[0],me.y+c.b[1],c.pin?-80:-4]];
    [4,8,12,16,22,28,36,46,58].forEach(g=>{[0,-.25,.25,-.5,.5].forEach(k=>{cand.push([me.x+k*w,me.y1-g-h/2,g],[me.x+k*w,me.y2+g+h/2,g])});
      [-.3,0,.3].forEach(k=>{cand.push([me.x1-g-w/2,me.y+k*h,g],[me.x2+g+w/2,me.y+k*h,g])})});
    let best=null;cand.forEach(([x,y,g])=>{x=Math.min(Math.max(x,w/2+2),358-w/2);y=Math.min(Math.max(y,h/2+2),238-h/2);
      const b={x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2};let cost=g*.6+Math.abs(x-me.x)*.03;
      boxes.forEach(o=>{if(over(b,o,3))cost+=200});hits.forEach(o=>{if(over(b,o,1))cost+=120});lets.forEach(o=>{if(over(b,o,2))cost+=200});out.forEach(o=>{if(over(b,o,4))cost+=300});
      obs.forEach(o=>{if(over(b,o,2))cost+=o.h?120:25});
      const mine=gapOf(b,me);if(boxes.some((o,j)=>j!==i&&gapOf(b,o)<mine-1))cost+=40;
      if(!best||cost<best.cost)best={cost,x,y}});
    out.push({lines,w,h,z,wt,x:best.x,y:best.y,c,x1:best.x-w/2,x2:best.x+w/2,y1:best.y-h/2,y2:best.y+h/2})});
  return out}

// task 351: where each car's letter badge sits, from the last frame. On the roof (the middle, else the back or the front) when that is
// clear of every crash star (its real points, starGap) and of the other cars; else just off the car, touching its edge, on the side where it
// covers no star, car, other letter, sign or word. c.lx: the roof spot along the car; c.off: [dx, dy] from the car's centre when off it.
function rectGap(o,x,y){const p=pose(o,1),a=p.a*Math.PI/180,dx=x-p.x,dy=y-p.y,lx=dx*Math.cos(a)+dy*Math.sin(a),ly=-dx*Math.sin(a)+dy*Math.cos(a),
  hw=16*o.s,hh=8.5*o.s;return Math.hypot(Math.max(0,Math.abs(lx)-hw),Math.max(0,Math.abs(ly)-hh))}
function letterAt(c){const p=pose(c,1),a=p.a*Math.PI/180;return c.off?[p.x+c.off[0],p.y+c.off[1],LB.r*c.s]:[p.x+c.lx*c.s*Math.cos(a),p.y+c.lx*c.s*Math.sin(a),LB.r*c.s]}
const STARP=STAR.match(/-?[\d.]+/g).map(Number).reduce((o,v,i)=>(i%2?o[o.length-1].push(v):o.push([v]),o),[]);
// how far a point is from a crash star at (hx, hy): 0 inside it
function starGap(hx,hy,x,y){const q=STARP.map(([a,b])=>[hx+a,hy+b]);let inside=false,g=1e9;
  for(let i=0,j=q.length-1;i<q.length;j=i++){const [x1,y1]=q[j],[x2,y2]=q[i];
    if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)inside=!inside;
    const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)));g=Math.min(g,Math.hypot(x-x1-t*dx,y-y1-t*dy))}
  return inside?0:g}
function letterSpots(d){const cars=d.cars,hits=d.hits||[],done=[],obs=obstacles(d.bg+(d.top||"")).filter(o=>o.h).concat(cars.filter(c=>c.mv&&c.segs.length).map(trailBox));
  cars.forEach((c,i)=>{c.lx=LB.x;c.off=null;if(!c.lab)return;
    const p=pose(c,1),a=p.a*Math.PI/180,R=LB.r*c.s;
    const cost=(x,y)=>{let k=0;
      hits.forEach(h=>{const g=starGap(h[0],h[1],x,y)-R-1;if(g<0)k+=100-g*10});
      cars.forEach((o,j)=>{if(j!==i){const g=rectGap(o,x,y)-R;if(g<1)k+=150+(1-g)*10}});
      done.forEach(q=>{if(Math.hypot(q[0]-x,q[1]-y)-q[2]-R<2)k+=150});
      obs.forEach(o=>{if(x+R>o.x1&&x-R<o.x2&&y+R>o.y1&&y-R<o.y2)k+=60});
      if(x-R<1||x+R>359||y-R<1||y+R>239)k+=80;return k};
    let best=null;
    [LB.x,LB.back,LB.front].forEach((lx,n)=>{const x=p.x+lx*c.s*Math.cos(a),y=p.y+lx*c.s*Math.sin(a),k=cost(x,y)+n*3;if(!best||k<best.k)best={k,lx,x,y}});
    if(best.k>6)for(let deg=0;deg<360;deg+=10){const th=deg*Math.PI/180;let t=0;   // out along the ray until the badge only just touches the car
      while(rectGap(c,p.x+t*Math.cos(th),p.y+t*Math.sin(th))<R-1)t+=.5;
      const x=p.x+t*Math.cos(th),y=p.y+t*Math.sin(th),k=cost(x,y)+20;if(k<best.k)best={k,lx:null,x,y}}
    if(best.lx==null)c.off=[best.x-p.x,best.y-p.y];else c.lx=best.lx;
    done.push([best.x,best.y,R])})}
/* one picture that plays: stage(item,{badges, sketch}) -> {svg, play(), end(), reset(), reveal()}
   sketch (task 357): a still that is pasted elsewhere as markup (FDR_SKETCH). When one moving car (mv) drives into cars that stand still,
   it arrives by a CSS animation in the still (then the crash star, then the tags), since no script runs there. */
function stage(it,o={}){
  const d=it.d(),cars=d.cars,svg=document.createElementNS(NS,"svg");
  letterSpots(d);
  svg.setAttribute("viewBox","0 0 360 240");svg.setAttribute("class",P+"svg");svg.setAttribute("role","img");
  const arv=o.sketch?cars.filter(c=>c.mv&&c.segs.length&&cars.every(x=>x===c||!x.segs.length)):[];
  if(arv.length)svg.classList.add(P+"sk");
  // how far back the arriving car starts: up to 70 along its last stretch, in the car's own units (body: along its heading; letter: in the picture's directions)
  const back=c=>{const p=pose(c,1),q=pose(c,Math.max(0,1-70/Math.max(70,c.segs[c.segs.length-1].P.len))),L=Math.hypot(p.x-q.x,p.y-q.y)/c.s,a=p.a*Math.PI/180;return{L:r1(L),dx:r1(-L*Math.cos(a)),dy:r1(-L*Math.sin(a))}};
  const wrap=(c,html,lbl)=>{if(!arv.includes(c))return html;const b=back(c);return `<g class="${P}arv" style="--dx:${lbl?b.dx:-b.L}px;--dy:${lbl?b.dy:0}px">${html}</g>`};
  let s=d.bg;
  cars.forEach(c=>{if(c.segs.length)s+=arrow(cat(...c.segs.map(z=>z.P.pts)),c.col)});
  cars.forEach(c=>{s+=`<g class="${P}car"><g>${wrap(c,body(c))}</g></g>`});
  s+=d.top||"";
  (d.hits||[]).forEach(h=>{s+=`<g transform="translate(${h[0]} ${h[1]})"><path class="${P}hit" d="${STAR}"/></g>`});
  cars.forEach(c=>{s+=`<g class="${P}lbl">${wrap(c,letter(c.lab),1)}</g>`});   // letters above the star (task 284)
  badges(d,it.f).forEach(b=>{s+=`<g transform="translate(${r1(b.x)} ${r1(b.y)})"><g class="${P}bd${b.wt?" "+P+"bd"+b.wt:""}" data-car="${b.c.id}" style="--tc:${b.c.col}"><rect x="${r1(-b.w/2)}" y="${-b.h/2}" width="${r1(b.w)}" height="${b.h}" rx="9" fill="${b.c.col}" class="${P}bdr"/>${b.lines.map((l,i)=>`<text y="${r1(-b.h/2+4+b.z*.94+b.z*1.25*i)}" text-anchor="middle" class="${P}bdt" font-size="${b.z}">${esc(l)}</text>`).join("")}</g></g>`});
  svg.innerHTML=s;
  const ls=[...svg.querySelectorAll("."+P+"lbl")],gs=[...svg.querySelectorAll("."+P+"car")].map((g,i)=>({c:cars[i],g,l:ls[i],rot:g.firstChild,t:ls[i].querySelector("text"),cb:ls[i].querySelector("circle."+P+"cb"),door:g.querySelector("."+P+"door")}));
  const hs=[...svg.querySelectorAll("."+P+"hit")];
  function frame(t){gs.forEach(e=>{const p=pose(e.c,t),tr=`translate(${r1(p.x)} ${r1(p.y)})`+(e.c.s!==1?` scale(${e.c.s})`:"");e.g.setAttribute("transform",tr);e.l.setAttribute("transform",tr);e.rot.setAttribute("transform",`rotate(${r1(p.a)})`);
      if(e.t){const [x,y]=e.c.off?[r1(e.c.off[0]/e.c.s),r1(e.c.off[1]/e.c.s)]:lbXY(p.a,e.c.lx);e.cb.setAttribute("cx",x);e.cb.setAttribute("cy",y);e.t.setAttribute("x",x);e.t.setAttribute("y",r1(y+5.4))}
      if(e.door){const k=Math.min(1,Math.max(0,(t-e.c.door[0])/(e.c.door[1]-e.c.door[0])));e.door.setAttribute("transform",`translate(5 -8.5) rotate(${r1(60*k)})`)}});
    hs.forEach((h,i)=>h.classList.toggle("on",t>=((d.hits[i][2]==null?1:d.hits[i][2])-1e-6)))}
  let raf=0,tm=0,show=o.badges!==false;
  const stopAll=()=>{cancelAnimationFrame(raf);clearTimeout(tm)};
  function play(){stopAll();svg.classList.remove("on");if(RM()){frame(1);if(show)svg.classList.add("on");return}
    let t0=0;const step=n=>{if(!t0)t0=n;const t=Math.min(1,(n-t0)/2400);frame(t);if(t<1)raf=requestAnimationFrame(step);else if(show)tm=setTimeout(()=>svg.classList.add("on"),180)};
    frame(0);raf=requestAnimationFrame(step)}
  function end(){stopAll();frame(1);svg.classList.toggle("on",show)}
  function reset(){stopAll();frame(0);svg.classList.remove("on")}
  function reveal(){show=true;end()}
  reset();return{svg,play,end,reset,reveal,stop:stopAll}}

/* ================= the rules, in the Reg.'s order ================= */
// g: group. s: section. t: short title. cap: the situation in plain words. f: fault % per car. why: the reason shown after a guess.
// game: used in "Guess the fault". ill: a note when the picture adds an illustration to a rule that gives no picture of its own.
const GROUPS=[
 {id:"gen",n:"1–5",t:"General"},{id:"same",n:"6–9",t:"Same lane"},{id:"adj",n:"10–11",t:"Adjacent lanes"},{id:"opp",n:"12",t:"Opposite ways"},
 {id:"int",n:"13–15",t:"Intersections"},{id:"lot",n:"16",t:"Parking lots"},{id:"oth",n:"17–19",t:"Other"},{id:"off",n:"20",t:"Driving offence"}];
const CTX={6:"s. 6 (1): B hits A from behind; same direction, same lane.",
 7:"s. 7 (1): A collides with B while B is entering the road from a parking place, private road or driveway.",
 8:"s. 8: a controlled-access road.",
 9:"s. 9 (1): three or more cars, same direction, same lane: a chain reaction.",
 10:"s. 10 (1): A collides with B; same direction, adjacent lanes.",
 11:"s. 11 (1): three or more cars, same direction, adjacent lanes: a pile-up.",
 12:"s. 12 (1): A collides with B; opposite directions, adjacent lanes.",
 13:"s. 13 (1): an intersection with no traffic signals or signs.",
 14:"s. 14 (1): an intersection with traffic signs.",
 15:"s. 15 (1): an intersection with traffic signals.",
 16:"s. 16 (1): parking lots. Thoroughfare: a main road into, through or out of the lot. Feeder lane: any other road in the lot (16 (5)).",
 17:"s. 17: other circumstances.",18:"s. 18: A fails to obey a direction or a sign.",19:"s. 19: what A was doing."};
const I=[];const add=o=>I.push(o);
const F0={A:0,B:100},F50={A:50,B:50},F100={A:100,B:0};

/* ---------- cards for the general rules (pictures, no motion) ---------- */
const box=(x,y,w,h,lines,c="cbox",z=13)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="10" class="${P}${c}"/>`+lines.map((l,i)=>`<text x="${x}" y="${y+z*.35+(i-(lines.length-1)/2)*z*1.25}" class="${P}cbt" font-size="${z}" text-anchor="middle">${esc(l)}</text>`).join("");
const down=(x,y1,y2)=>`<path d="M${x} ${y1}V${y2-6}" class="${P}carrow"/><path d="M${x-6} ${y2-8}L${x} ${y2}L${x+6} ${y2-8}Z" class="${P}carrowf"/>`;
const right=(x1,x2,y)=>`<path d="M${x1} ${y}H${x2-6}" class="${P}carrow"/><path d="M${x2-8} ${y-6}L${x2} ${y}L${x2-8} ${y+6}Z" class="${P}carrowf"/>`;
const slash=(x,y)=>ln(x-23,y-23,x+23,y+23,"slash");
add({k:"c1",card:1,g:"gen",s:"s. 1 and 2",t:"The centre line, and who uses these rules",
 cap:"Centre line: the line marked in the middle of the road. With no line: the middle of the road, or of the part not blocked by parked cars, a snowbank or another object (s. 1). An insurer sets its own insured's fault with these rules; the Reg.'s diagrams only illustrate them (s. 2).",
 svg:()=>G+lab(180,20,"A line is marked: that is the centre line",{z:12})+rc(0,30,360,60)+eH(30)+eH(90)+cH(60)+still("X1",90,77)+still("X2",250,44,180)+
  lab(180,124,"No line: the middle of the part not blocked",{z:12})+rc(0,134,360,84)+eH(134)+eH(218)+ln(0,165,360,165,"vl")+
  still("X3",50,205)+still("X4",110,205)+still("X5",170,205)+`<ellipse cx="282" cy="205" rx="52" ry="13" class="${P}snow"/>`+lab(282,209,"snowbank",{z:10})+lab(340,160,"middle",{z:10,a:"end"})});
add({k:"c3",card:1,g:"gen",s:"s. 3",t:"What does not change the %",
 cap:"Fault is set without looking at the weather, the road, visibility, what pedestrians did, or where on the car the contact was.",
 svg:()=>{const ic=(x,y,sym,t)=>`<circle cx="${x}" cy="${y}" r="31" class="${P}ico"/>${sym}${slash(x,y)}`+lab(x,y+48,t,{z:12});
  const cloud=(x,y)=>`<g class="${P}symf"><circle cx="${x-8}" cy="${y-3}" r="8"/><circle cx="${x+2}" cy="${y-8}" r="10"/><circle cx="${x+11}" cy="${y-1}" r="7"/><rect x="${x-16}" y="${y-3}" width="28" height="9" rx="4"/></g>`+[-8,0,8].map(d=>ln(x+d,y+11,x+d-3,y+19,"rain")).join("");
  const road=(x,y)=>`<path d="M${x-13} ${y+20}L${x-6} ${y-20}H${x+6}L${x+13} ${y+20}Z" class="${P}symr"/>`+ln(x,y-16,x,y-8,"dash")+ln(x,y+2,x,y+12,"dash")+`<path d="M${x-9} ${y+4}q3 -4 6 0" class="${P}ice"/>`;
  const fog=(x,y)=>[-10,-2,6,14].map((d,i)=>ln(x-15+(i%2)*4,y+d-2,x+15-(i%2)*4,y+d-2,"fog")).join("");
  const ped=(x,y)=>`<circle cx="${x}" cy="${y-13}" r="5" class="${P}symf2"/><path d="M${x} ${y-7}V${y+6}M${x} ${y+6}L${x-6} ${y+17}M${x} ${y+6}L${x+6} ${y+17}M${x-8} ${y-2}H${x+8}" class="${P}symp"/>`;
  const hit=(x,y)=>still("X9",x,y)+`<circle cx="${x+16}" cy="${y-7}" r="4.5" class="${P}tgt"/><circle cx="${x-15}" cy="${y+7}" r="4.5" class="${P}tgt"/>`;
  return G+ic(60,60,cloud(60,60),"Weather")+ic(180,60,road(180,60),"Road conditions")+ic(300,60,fog(300,60),"Visibility")+ic(110,160,ped(110,160),"Pedestrians")+ic(250,160,hit(250,160),"Where it was hit")}});
add({k:"c41",card:1,g:"gen",s:"s. 4 (1)",t:"More than one rule fits",
 cap:"If more than one rule applies to the insured, only the rule that gives the insured the least fault applies.",
 svg:()=>G+lab(180,28,"Two rules fit your insured",{z:15})+box(95,90,140,58,["Rule 1","more fault"],"cbox")+box(265,90,140,58,["Rule 2","less fault"],"cboxok")+down(265,122,160)+box(180,192,300,50,["Only Rule 2 applies"],"cboxres",16)});
add({k:"c42",card:1,g:"gen",s:"s. 4 (2)",t:"Two rules: 100% and 0%",
 cap:"Despite 4 (1): two cars, two rules apply, one makes the insured 100% at fault and the other 0%. The insured is deemed 50% at fault.",
 svg:()=>G+lab(180,28,"Two cars, two rules",{z:15})+box(95,90,140,58,["Rule 1","100%"],"cbox",15)+box(265,90,140,58,["Rule 2","0%"],"cbox",15)+down(95,122,160)+down(265,122,160)+box(180,192,300,50,["Deemed 50% at fault"],"cboxres",17)});
add({k:"c5",card:1,g:"gen",s:"s. 5",t:"No rule fits",
 cap:"If no rule describes the incident, use the ordinary rules of law (5 (1)). If there isn't enough information, the same, unless these rules say otherwise (5 (2)).",
 svg:()=>G+box(85,62,150,56,["No rule","describes it"],"cbox")+right(164,190,62)+box(275,62,160,56,["Ordinary","rules of law"],"cboxres")+lab(275,106,"s. 5 (1)",{z:11,c:"mono"})+
  box(85,162,150,56,["Not enough","information"],"cbox")+right(164,190,162)+box(275,162,160,56,["Ordinary","rules of law"],"cboxres")+lab(262,206,"unless these rules say otherwise",{z:10.5})+lab(275,222,"s. 5 (2)",{z:11,c:"mono"})});

/* ---------- 6: same direction, same lane: A hit from behind ---------- */
add({k:"6-2",g:"same",s:"6 (2)",t:"Rear-ended",f:F0,game:1,
 cap:"A is stopped or moving forward. B, behind A in the same lane, hits A's rear.",why:"B hit A from behind in the same lane. A was stopped or moving forward.",
 d:()=>({bg:G+R2(),cars:[car("A",[[190,138],[225,138]],{b:[10,36]}),car("B",[[30,138],[193,138]],{b:[-20,-34]})],hits:[[209,138]]})});
add({k:"6-3",g:"same",s:"6 (3)",t:"Hit from behind while turning off",f:F0,game:1,
 cap:"A is turning right or left to enter a side road, private road or driveway. B, behind in the same lane, hits A.",why:"A was turning off the road; B hit it from behind.",
 d:()=>({bg:G+R2({bot:[[250,286]]})+drive(250,156,240)+lab(296,206,"driveway",{a:"start"}),
  cars:[car("A",cat([[160,138]],arc(235,171,33,-90,-50))),car("B",[[40,138],[227,138]],{b:[-46,-34]})],hits:[[243,137]]})});
add({k:"6-4",g:"same",s:"6 (4)",t:"Hit from behind while parking",f:F0,game:1,
 cap:"A is moving forward into a parking place on the right or left side of the road. B, behind in the same lane, hits A.",why:"A was moving forward into a parking place; B hit it from behind.",
 d:()=>({bg:G+R2({bot:[[0,360]]})+PARK([84,140,196,252,308])+lab(224,194,"parking place"),
  cars:[car("A",[[125,138],[165,138],[185,140],[200,145],[215,152]],{b:[34,-40]}),car("B",[[25,138],[184,138]],{b:[-30,-34]})],hits:[[200,142]]})});

/* ---------- 7: B entering the road ---------- */
add({k:"7-2",g:"same",s:"7 (2)",t:"Pulling out of a parking place",f:F0,game:1,
 cap:"B is leaving a parking place. A is passing the parking place and they collide.",why:"B was leaving a parking place while A passed it.",
 d:()=>({bg:G+R2({bot:[[0,360]]})+PARK([60,116,172,228,284])+lab(256,194,"parking places"),
  cars:[car("A",[[10,138],[150,138]],{b:[10,-34]}),car("B",[[88,167],[104,166],[118,160],[132,152]],{t:[.4,1],b:[-56,24]})],hits:[[146,146]]})});
add({k:"7-3",g:"same",s:"7 (3)",t:"Coming out of a driveway",f:F0,game:1,
 cap:"B is entering the road from a private road or driveway, with no traffic signals or signs. A is passing it and they collide.",why:"B was coming onto the road from a driveway, with no signals or signs.",
 d:()=>({bg:G+R2({bot:[[200,236]]})+drive(200,156,240)+lab(244,204,"driveway or",{a:"start"})+lab(244,217,"private road",{a:"start"})+lab(180,40,"No traffic signals or signs"),
  cars:[car("A",[[10,138],[204,138]],{t:[.15,1],b:[-30,-34]}),car("B",cat([[218,236]],arc(258,175,40,180,240)),{b:[50,-24]})],hits:[[220,141]]})});

/* ---------- 8: entrance lane ---------- */
add({k:"8",g:"same",s:"8",t:"Entrance lane",f:F0,game:1,
 cap:"On a controlled-access road, B is entering from an entrance lane. A, on the road, collides with B.",why:"B was entering the controlled-access road from the entrance lane.",
 d:()=>({bg:G+`<path d="M-30 262C50 205 105 158 170 154L300 154L345 136" class="${P}ramp"/>`+rc(0,64,360,72)+eH(64)+eH(136,[[130,330]])+dH(100)+dH(136,[],130,300)+
   lab(12,56,"controlled-access road",{a:"start"})+lab(118,214,"entrance lane",{a:"start"}),
  cars:[car("A",[[15,118],[187,118]],{b:[-40,-40]}),car("B",[[15,232],[60,196],[110,166],[160,155],[186,150],[210,134]],{b:[48,26]})],hits:[[203,126]]})});

/* ---------- 9: chain reaction ---------- */
add({k:"c92",card:1,g:"same",s:"9 (2)",t:"Each pair on its own",
 cap:"In a chain reaction, the fault for each collision between two cars is set without looking at their other collisions.",
 svg:()=>G+R2()+still("C",190,138)+still("B",230,138)+still("A",270,138)+
  `<path d="M210 74V64H290V74" class="${P}brA"/><path d="M170 188V198H250V188" class="${P}brC"/>`+lab(250,54,"A and B: judged alone",{z:12})+lab(210,216,"B and C: judged alone",{z:12})+
  ln(250,92,250,126,"ldr")+ln(210,184,210,150,"ldr")});
// chain scenes: one wide lane, cars drawn 1.5 times bigger; after each hit the cars roll apart so each badge sits by its own car
const LANE1=rc(0,96,360,48)+eH(96)+eH(144),S15={s:1.5};
add({k:"9-3",g:"same",s:"9 (3)",t:"Chain reaction, all moving",f:{A:0,B:50,C:100},sp:"A–B: A 0%, B 50% · B–C: B 0%, C 100%",
 cap:"Three cars in one lane, all moving. A leads, B is second, C is third.",why:"All three were moving: in A–B, B is 50%; in B–C, C is 100%.",
 d:()=>({bg:G+LANE1,cars:[car("A",[[205,120]],{...S15,segs:[[0,.6,[[205,120],[262,120]]],[.6,1,[[262,120],[322,120]]]],b:[0,-44]}),
   car("B",[[80,120]],{...S15,segs:[[0,.6,[[80,120],[214,120]]],[.6,.8,[[214,120],[234,120]]],[.8,1,[[234,120],[252,120]]]],b:[0,54],bl:["B 50% vs A","B 0% vs C"]}),
   car("C",[[10,120]],{...S15,segs:[[0,.8,[[10,120],[186,120]]]],b:[0,-44]})],
  hits:[[287,120],[219,120]]})});
add({k:"9-4",g:"same",s:"9 (4)",t:"Chain reaction, only C moving",f:{A:0,B:0,C:100},sp:"A–B: no one at fault · B–C: B 0%, C 100%",
 cap:"The same chain, but only C is moving. C hits B, and B hits A.",why:"Only C was moving: no one is at fault for A–B; C is 100% for B–C.",
 d:()=>({bg:G+LANE1,cars:[car("A",[[308,120]],{...S15,segs:[[.85,1,[[308,120],[322,120]]]],b:[0,-44],stop:1}),
   car("B",[[220,120]],{...S15,segs:[[.55,.85,[[220,120],[260,120]]]],b:[0,54],bl:["B 0% vs A","B 0% vs C"],stop:1}),
   car("C",[[10,120]],{...S15,segs:[[0,.55,[[10,120],[172,120]]],[.55,.75,[[172,120],[190,120]]]],b:[0,-44],mv:1})],hits:[[225,120],[291,120]]})});

/* ---------- 10 and 11: same direction, adjacent lanes ---------- */
const lineLab=lab(352,116,"centre line",{a:"end",z:10});
add({k:"10-2",g:"adj",s:"10 (2)",t:"Sideswipe on the centre line",f:F50,game:1,
 cap:"Same direction, side by side. Neither changes lanes, and both are on or over the centre line when they sideswipe.",why:"Neither changed lanes and both were on or over the centre line.",
 d:()=>({bg:G+ONE(2)+lineLab,cars:[car("A",[[40,104],[150,106],[225,111.5]],{b:[0,-34]}),car("B",[[20,136],[140,134],[215,128.5]],{b:[0,34]})],hits:[[218,120]]})});
add({k:"10-3",g:"adj",s:"10 (3)",t:"Sideswipe, positions unknown",f:F50,game:1,
 cap:"Same direction, side by side. Where each car was on the road when they sideswiped can't be determined.",why:"Their positions on the road can't be determined.",
 d:()=>({bg:G+ONE(2)+lineLab,top:qm(150,72)+qm(150,192),cars:[car("A",[[40,102],[220,109]],{b:[0,-34]}),car("B",[[25,138],[212,130.5]],{b:[0,34]})],hits:[[215,120]]})});
add({k:"10-4",g:"adj",s:"10 (4)",t:"B changes lanes",f:F0,game:1,
 cap:"Same direction, adjacent lanes. B is changing lanes when they collide.",why:"B was changing lanes.",
 d:()=>({bg:G+ONE(2),cars:[car("A",[[20,138],[200,138]],{b:[0,34]}),car("B",[[40,102],[140,103],[205,124]],{b:[0,-40]})],hits:[[214,133]]})});
add({k:"10-5",g:"adj",s:"10 (5)",t:"Left turn at an intersection, B overtaking",f:{A:25,B:75},game:1,
 cap:"A is turning left at an intersection. B is overtaking A to pass it.",why:"A was turning left at an intersection while B overtook it. The only 25 / 75 split in the Reg.",
 d:()=>({bg:G+R2({top:[[234,306]],mid:[[234,306]]})+sideUp(234),cars:[car("A",cat([[150,138]],arc(240,90,48,90,40)),{b:[52,14]}),car("B",[[30,138],[70,138],[105,106],[130,104],[258,104]],{b:[-40,-40]})],hits:[[272,110]]})});
const dwTop=x=>drive(x,30,84)+house(x+18,16)+lab(x+44,58,"driveway",{a:"start"});
add({k:"10-6",g:"adj",s:"10 (6)",t:"Left into a driveway, B overtaking",f:F50,game:1,
 cap:"A is turning left into a private road or driveway. B is overtaking A to pass it.",why:"A was turning left into a driveway while B overtook it: 50 / 50, not 25 / 75.",
 d:()=>({bg:G+R2({top:[[252,288]]})+dwTop(252),cars:[car("A",cat([[150,138]],arc(230,98,40,90,40)),{b:[50,16]}),car("B",[[30,138],[70,138],[105,106],[130,104],[244.5,104]],{b:[-44,-40]})],hits:[[259,112]]})});
add({k:"10-7",g:"adj",s:"10 (7)",t:"Left into a driveway, B passing stopped cars",f:F0,game:1,
 cap:"A is turning left into a private road or driveway. B is passing one or more cars stopped behind A.",why:"B was passing cars stopped behind A while A turned left into a driveway.",
 d:()=>({bg:G+R2({top:[[252,288]]})+dwTop(252),cars:[car("X1",[[194,138]],{stop:1}),car("X2",[[156,138]],{stop:1}),car("A",arc(230,98,40,90,40),{t:[.35,1],b:[50,16]}),
   car("B",[[20,138],[60,138],[95,104],[244.5,104]],{b:[-44,-40],mv:1})],hits:[[259,112]]})});
add({k:"11-2",g:"adj",s:"11 (2)",t:"Pile-up",f:{A:50,B:50,C:50},sp:"Each collision between two cars: 50% each",
 cap:"Three or more cars, same direction, in adjacent lanes: a pile-up.",why:"In a pile-up, each collision between two cars is 50 / 50.",
 d:()=>({bg:G+ONE(3,66),cars:[car("A",[[60,84],[160,86],[232,96]],{b:[0,-34],bl:["A 50% vs B"]}),car("B",[[40,120],[140,120],[222,112]],{b:[-118,0],bl:["B 50% vs A","B 50% vs C"]}),
   car("C",[[20,156],[120,154],[205,129]],{b:[10,62],bl:["C 50% vs B"]})],hits:[[227,104],[212,121]]})});

/* ---------- 12: opposite directions ---------- */
add({k:"12-2",g:"opp",s:"12 (2)",t:"Both on the centre line",f:F50,game:1,
 ill:"Note: the Reg.'s words in 12 (2) are “on or over the centre lane”; 10 (2) says “centre line”.",
 cap:"Opposite directions, adjacent lanes. Neither changes lanes, and both are on or over the centre line when they sideswipe.",why:"Neither changed lanes and both were on or over the centre line.",
 d:()=>({bg:G+R2(),cars:[car("A",[[20,138],[100,137],[185,128.5]],{b:[-10,36]}),car("B",[[340,102],[260,103],[199,111.5]],{b:[10,-36]})],hits:[[192,120]]})});
add({k:"12-3",g:"opp",s:"12 (3)",t:"Opposite ways, positions unknown",f:F50,game:1,
 cap:"Opposite directions, a sideswipe. Where each car was on the road can't be determined.",why:"Their positions on the road can't be determined.",
 d:()=>({bg:G+R2(),top:qm(120,66)+qm(270,196),cars:[car("A",[[20,138],[185,129]],{b:[-10,36]}),car("B",[[340,102],[199,111]],{b:[10,-36]})],hits:[[192,120]]})});
add({k:"12-4",g:"opp",s:"12 (4)",t:"B over the centre line",f:F0,game:1,
 cap:"Opposite directions. B is over the centre line when they collide.",why:"B was over the centre line.",
 d:()=>({bg:G+R2(),cars:[car("A",[[20,138],[190,138]],{b:[-20,36]}),car("B",[[330,103],[250,106],[196,124]],{b:[20,-48]})],hits:[[193,130]]})});
add({k:"12-5",g:"opp",s:"12 (5)",t:"B turns left in front of A",f:F0,game:1,
 cap:"Opposite directions. B turns left into the path of A.",why:"B turned left into A's path.",
 d:()=>({bg:G+R2({bot:[[234,306]],mid:[[234,306]]})+sideDown(234),cars:[car("A",[[20,138],[232,138]],{b:[-40,36]}),car("B",cat([[350,102]],arc(288,138,36,270,215)),{b:[10,-42]})],hits:[[250,131]]})});
add({k:"12-6",g:"opp",s:"12 (6)",t:"A overtaking, B pulls out",f:F0,game:1,
 cap:"B is leaving a parking place or coming out of a private road or driveway. A is overtaking to pass another car.",why:"B was pulling out while A overtook another car.",
 d:()=>({bg:G+R2({top:[[200,236]]})+drive(200,30,84)+house(218,16)+lab(242,42,"driveway",{a:"start"}),
  cars:[car("X1",[[110,138],[180,138]]),car("A",[[20,138],[60,138],[95,104],[194,102]],{b:[-40,-36]}),car("B",[[218,46],[218,92]],{t:[.3,1],b:[58,-26]})],hits:[[211,104]]})});

/* ---------- 13 to 15: intersections ---------- */
// geometry shared by several rules: "first in" (A crosses, B comes later) and "same time" (A from the south, on B's right)
const firstIn=(o={})=>[car("A",[[198,236]],{segs:o.aSegs||[[0,1,[[198,236],[198,124]]]],b:[46,-6]}),car("B",[[20,138]],{segs:o.bSegs||[[.25,1,[[20,138],[173,138]]]],b:[-50,-30]})];
const sameTime=(o={})=>[car("A",[[198,236]],{segs:o.aSegs||[[0,1,[[198,236],[198,150]]]],b:[54,-30]}),car("B",[[0,138]],{segs:o.bSegs||[[0,1,[[0,138],[172,138]]]],b:[-36,-36]})];
const rightTag=lab(300,222,"A is on B's right",{z:11});
add({k:"13-2",g:"int",s:"13 (2)",t:"No signs: A gets there first",f:F0,game:1,
 cap:"No traffic signals or signs. A enters the intersection before B.",why:"A entered the intersection first.",
 d:()=>({bg:X()+lab(232,210,"A in 1st",{a:"start"})+lab(14,174,"B in 2nd",{a:"start"}),cars:firstIn(),hits:[[190,134]]})});
add({k:"13-3",g:"int",s:"13 (3)",t:"No signs: same time, A on the right",f:F0,game:1,
 cap:"No traffic signals or signs. Both enter at the same time, and A is to the right of B.",why:"They entered together and A was on B's right.",
 d:()=>({bg:X()+rightTag,cars:sameTime(),hits:[[190,142]]})});
add({k:"13-4",g:"int",s:"13 (4)",t:"No signs: who was first?",f:F50,game:1,
 cap:"No traffic signals or signs. It can't be established whether A or B entered first.",why:"No one can establish who entered first, so each is deemed 50%.",
 d:()=>({bg:X(),top:qm(110,200)+qm(260,60),cars:sameTime(),hits:[[190,142]]})});
add({k:"14-2",g:"int",s:"14 (2)",t:"B ignores a sign",f:F0,game:1,
 cap:"Traffic signs. B fails to obey a stop sign, yield sign or a similar sign, or flares or other signals on the ground.",why:"B didn't obey the sign.",
 d:()=>({bg:X({sg:{E:"stop"}}),cars:firstIn(),hits:[[190,134]]})});
add({k:"14-3",g:"int",s:"14 (3)",t:"Both run stop signs",f:F50,game:1,
 cap:"Traffic signs. Each driver fails to obey a stop sign.",why:"Both failed to obey a stop sign.",
 d:()=>({bg:X({sg:{E:"stop",N:"stop"}}),cars:sameTime(),hits:[[190,142]]})});
add({k:"14-4",g:"int",s:"14 (4)",t:"Who ran the stop sign?",f:F50,game:1,
 cap:"Traffic signs. It can't be established who failed to obey a stop sign.",why:"No one can establish who failed to stop, so each is deemed 50%.",
 d:()=>({bg:X({sg:{E:"stop",N:"stop"}}),top:qm(110,206)+qm(260,60),cars:sameTime(),hits:[[190,142]]})});
const ALL={E:"all",N:"all",W:"all",S:"all"};
const firstStop={aSegs:[[0,.3,[[198,236],[198,176]]],[.5,1,[[198,176],[198,124]]]],bSegs:[[.15,.6,[[10,138],[124,138]]],[.75,1,[[124,138],[173,138]]]]};
const bothStop={aSegs:[[0,.35,[[198,236],[198,176]]],[.55,1,[[198,176],[198,150]]]],bSegs:[[0,.35,[[20,138],[124,138]]],[.55,1,[[124,138],[172,138]]]]};
add({k:"14-5",g:"int",s:"14 (5)",t:"All-way stop: A first",f:F0,game:1,
 cap:"All-way stop. A arrives at the intersection first and stops.",why:"At the all-way stop, A arrived first and stopped.",
 d:()=>({bg:X({sg:ALL})+lab(252,222,"A stops 1st",{a:"start"})+lab(14,174,"B arrives 2nd",{a:"start"}),cars:firstIn(firstStop),hits:[[190,134]]})});
add({k:"14-6",g:"int",s:"14 (6)",t:"All-way stop: same time, A on the right",f:F0,game:1,
 cap:"All-way stop. Both arrive at the same time and stop; A is to the right of B.",why:"They arrived and stopped together, and A was on B's right.",
 d:()=>({bg:X({sg:ALL})+rightTag,cars:sameTime(bothStop),hits:[[190,142]]})});
add({k:"14-7",g:"int",s:"14 (7)",t:"All-way stop: who was first?",f:F50,game:1,
 cap:"All-way stop. It can't be established who arrived first.",why:"No one can establish who arrived first, so each is deemed 50%.",
 d:()=>({bg:X({sg:ALL}),top:qm(100,206)+qm(270,46),cars:sameTime(bothStop),hits:[[190,142]]})});
add({k:"15-2",g:"int",s:"15 (2)",t:"B disobeys the signal",f:F0,game:1,
 cap:"Traffic signals. B fails to obey a traffic signal.",why:"B didn't obey the traffic signal.",
 d:()=>({bg:X({sg:{E:"r",N:"g"}})+lab(108,198,"B: red",{a:"start"})+lab(244,198,"A: green",{a:"start"}),cars:firstIn(),hits:[[190,134]]})});
add({k:"15-3",g:"int",s:"15 (3)",t:"Signals: can't tell",f:F50,game:1,
 cap:"Traffic signals. It can't be established whether either driver failed to obey a signal.",why:"No one can establish who disobeyed the signal, so each is deemed 50%.",
 d:()=>({bg:X({sg:{E:"q",N:"q"}}),cars:sameTime(),hits:[[190,142]]})});
add({k:"15-4",g:"int",s:"15 (4)",t:"Signals not working",f:F0,
 cap:"The traffic signals are not working: treat it as an all-way stop (s. 14 (5) to (7)). Shown: A arrived first and stopped, so s. 14 (5) gives this split.",
 why:"Dead signals = an all-way stop; here A arrived first and stopped (14 (5)).",ill:"Illustration: 15 (4) itself gives no split: it sends you to the all-way stop rules. The case shown is s. 14 (5).",
 d:()=>({bg:X({sg:{E:"off",N:"off",W:"off",S:"off"}})+lab(180,232,"signals out = all-way stop",{z:11})+lab(252,206,"A stops 1st",{a:"start"}),cars:firstIn(firstStop),hits:[[190,134]]})});

/* ---------- 16: parking lots ---------- */
function LOT(){let s=`<rect width="360" height="240" class="${P}lot"/>`+rc(0,90,360,60)+eH(90,[[60,100],[220,260]])+eH(150,[[60,100],[220,260]])+dH(120);
  [60,220].forEach(x=>{s+=rc(x,0,40,90)+rc(x,150,40,90)+eV(x,[[90,150]])+eV(x+40,[[90,150]]);
    [[x-34,x],[x+40,x+74]].forEach(([a,b])=>[8,32,56,80,160,184,208,232].forEach(y=>{s+=ln(a,y,b,y,"stall")}))});
  return s+lab(150,112,"thoroughfare",{z:11})+lab(84,46,"feeder lane",{z:10,r:-90})+lab(244,46,"feeder lane",{z:10,r:-90})}
add({k:"16-2",g:"lot",s:"16 (2)",t:"On a thoroughfare",f:F0,
 cap:"On a thoroughfare, fault is set as if the thoroughfare were a road. Shown: B, behind A, hits the back of A (rear-ends it), as in s. 6 (2).",why:"A thoroughfare counts as a road, so the rear-end rule applies.",
 ill:"Illustration: 16 (2) itself gives no split; the rear-end case shown uses s. 6 (2).",
 d:()=>({bg:LOT(),cars:[car("A",[[150,135],[200,135]],{b:[10,34]}),car("B",[[20,135],[168,135]],{b:[-30,34]})],hits:[[184,135]]})});
add({k:"16-3",g:"lot",s:"16 (3)",t:"Out of a feeder lane",f:F100,game:1,
 cap:"A is leaving a feeder lane and fails to yield the right of way to B on the thoroughfare.",why:"A came out of the feeder lane without yielding to B on the thoroughfare.",
 d:()=>({bg:LOT(),cars:[car("A",[[240,10],[240,128]],{t:[.2,1],b:[50,-30]}),car("B",[[20,135],[215,135]],{b:[-34,36]})],hits:[[231,133]]})});
add({k:"16-4",g:"lot",s:"16 (4)",t:"Out of a parking space",f:F100,game:1,
 cap:"A is leaving a parking space and fails to yield the right of way to B on a feeder lane or thoroughfare.",why:"A came out of the parking space without yielding to B.",
 d:()=>({bg:LOT(),cars:[car("A",[[203,196],[215,195],[228,188],[236,180]],{t:[.3,1],b:[-56,-30]}),car("B",[[244,250],[244,205]],{b:[54,10]})],hits:[[241,188]]})});

/* ---------- 17 to 19: other circumstances ---------- */
add({k:"17-1",g:"oth",s:"17 (1)",t:"Parked car",f:F0,game:1,
 cap:"A is parked when B hits it.",why:"A was parked.",
 d:()=>({bg:G+R2({bot:[[0,360]]})+PARK([84,140,196,252,308]),cars:[car("A",[[232,167]],{b:[10,36],stop:1}),car("B",[[20,138],[140,139],[170,150],[191.8,158.7]],{b:[-20,-40],mv:1})],hits:[[215,154]]})});   // B's front corner only touches A's rear (task 357)
add({k:"17-2",g:"oth",s:"17 (2)",t:"Illegally stopped, outside town",f:F100,game:1,
 cap:"Outside a city, town or village, A is illegally parked, stopped or standing when B hits it.",why:"A was illegally stopped outside a city, town or village.",
 // task 357: A stands still in its lane (hazard lights, no arrow) with the no-stopping sign right beside it on its side of the road;
// B drives in (trail) and only touches A's rear: cars 1.95 times bigger (they still fit their 36-unit lane), A's body starts at 256 - 31.2, B's front ends there. Each tag sits by its own car.
 d:()=>({bg:G+R2()+tree(40,40)+tree(70,58)+tree(300,40)+tree(336,206)+tree(110,206)+lab(180,30,"outside a city, town or village",{z:12})+nostop(268,174)+lab(268,200,"no stopping"),
  cars:[car("A",[[256,138]],{s:1.95,b:[0,-42],pin:1,stop:1}),car("B",[[20,138],[193.6,138]],{s:1.95,b:[-24,40],pin:1,mv:1})],hits:[[224.8,149]]})});
add({k:"18-a",g:"oth",s:"18 (a)",t:"Ignores a police officer",f:F100,game:1,
 cap:"A fails to obey a police officer's direction and collides with B.",why:"A didn't obey the police officer's direction.",
 d:()=>({bg:X()+officer(236,178)+lab(250,204,"officer: stop",{a:"start"}),cars:[car("A",[[198,236],[198,163]],{b:[-50,26]}),car("B",[[20,138],[200,138]],{b:[0,-36]})],hits:[[198,147]]})});
add({k:"18-b",g:"oth",s:"18 (b)",t:"Ignores a do not enter sign",f:F100,game:1,
 cap:"A fails to obey a do not enter sign and collides with B.",why:"A went past a do not enter sign.",
 d:()=>({bg:G+ONE(2)+dne(26,176)+lab(42,180,"do not enter",{a:"start"})+lab(300,74,"one way ←",{z:12}),
  cars:[car("A",[[0,138],[180,138]],{b:[-10,-36]}),car("B",[[350,138],[212,138]],{h:180,b:[10,36]})],hits:[[196,138]]})});
add({k:"18-c",g:"oth",s:"18 (c)",t:"Ignores a no passing sign",f:F100,game:1,
 cap:"A fails to obey a prohibited passing sign and collides with B.",why:"A passed where a sign prohibits passing.",
 d:()=>({bg:G+R2()+nopass(40,176),cars:[car("X1",[[100,138],[160,138]]),car("A",[[20,138],[70,138],[100,108],[190,102]],{b:[-36,-36]}),car("B",[[350,102],[222,102]],{b:[30,-36]})],hits:[[206,102]]})});
add({k:"18-d",g:"oth",s:"18 (d)",t:"Ignores a no turn sign",f:F100,game:1,
 cap:"A fails to obey a prohibited turn sign and collides with B.",why:"A turned where a sign prohibits it.",
 d:()=>({bg:X()+noleft(124,176)+lab(124,202,"no left turn"),cars:[car("A",cat([[20,138]],arc(158,98,40,90,50)),{b:[40,40]}),car("B",[[350,102],[208,102]],{b:[20,-36]})],hits:[[194,112]]})});
add({k:"19-a",g:"oth",s:"19 (a)",t:"Backing up",f:F100,game:1,
 cap:"A is backing up when the collision happens.",why:"A was backing up.",
 d:()=>({bg:G+R2({bot:[[200,236]]})+drive(200,156,240)+lab(244,224,"driveway",{a:"start"}),cars:[car("A",[[218,205],[218,150]],{rev:1,b:[52,22]}),car("B",[[20,138],[193,138]],{t:[.1,1],b:[-10,-36]})],hits:[[209,140]]})});
add({k:"19-b",g:"oth",s:"19 (b)",t:"U-turn",f:F100,game:1,
 cap:"A is making a U-turn when the collision happens.",why:"A was making a U-turn.",
 d:()=>({bg:G+R2(),cars:[car("A",cat([[100,138]],arc(180,120,18,90,10)),{b:[-6,44]}),car("B",[[350,102],[225,102]],{b:[10,-36]})],hits:[[208,108]]})});
add({k:"19-c",g:"oth",s:"19 (c)",t:"An open door",f:F100,game:1,
 cap:"The driver of A, or a passenger in A, opens a door or leaves it open.",why:"A's door was opened, or left open.",
 d:()=>({bg:G+R2({bot:[[0,360]]})+PARK([84,140,252,308]),cars:[car("A",[[200,167]],{door:[.12,.4],b:[0,36],stop:1}),car("B",[[20,138],[184,140]],{t:[.2,1],b:[-20,-36],mv:1})],hits:[[204,152]]})});

/* ---------- 20: charged with a driving offence ---------- */
add({k:"c20",card:1,g:"off",s:"s. 20",t:"Charged with a driving offence",
 cap:"Charged, as a result of the incident, with one of (a) to (f). If A's driver is charged and B is wholly or partly at fault under these rules, the insured's fault is set by the ordinary rules of law, not these rules (20 (2)).",
 svg:()=>{const L=[["a","Impaired by alcohol, a drug, or both"],["b","Alcohol or drug level over the legal limit"],["c","An indictable offence in operating the car"],["d","Failed or refused a breath or body sample"],["e","Failed or refused physical tests or evaluation"],["f","Speeding by 16 km/h or more"]];
  return G+lab(180,22,"Driving offences, s. 20 (1)",{z:14})+L.map(([k,t],i)=>`<text x="12" y="${48+i*21}" class="${P}cbt ${P}mono" font-size="12" text-anchor="start">(${k})</text><text x="40" y="${48+i*21}" class="${P}cbt${k==="f"?" "+P+"hot":""}" font-size="11.5" text-anchor="start">${esc(t)}</text>`).join("")+
   box(180,194,336,62,["A charged + B wholly or partly at fault","= ordinary rules of law (20 (2))"],"cboxres",13)}});

/* ================= the overview map (XPL.TOOLS.oapmap) ================= */
const MAP=[
 {id:"gen",t:"General rules",s:"Sections 1 to 5",tone:"other",one:"How fault is set, and what is ignored",
  keys:["Ignore weather, road","Least fault applies","100% vs 0% → 50%","No rule: ordinary law"],
  lines:[["Centre line: the line marked in the middle of the road. No line: the middle of the road, or of the part not blocked by parked cars, a snowbank or another object.","s. 1"],["An insurer sets its insured's fault for loss or damage from using a car by these rules.","s. 2 (1)"],["The diagrams in the Reg. only illustrate the situations.","s. 2 (2)"],["Fault ignores the weather, road conditions, visibility, what pedestrians did, and where on the car the contact was.","s. 3"],["More than one rule applies: only the rule with the least fault for the insured applies.","s. 4 (1)"],["Two cars, two rules, one says 100% and the other 0%: the insured is deemed 50% at fault.","s. 4 (2)"],["No rule describes the incident: ordinary rules of law.","s. 5 (1)"],["Not enough information: ordinary rules of law, unless these rules say otherwise.","s. 5 (2)"]]},
 {id:"same",t:"Same direction, same lane",s:"Sections 6 to 9",tone:"a",one:"Rear-ends, cars pulling out, ramps, chain reactions",
  keys:["Rear-ended: 0 / 100","Turning off: 0 / 100","Parking: 0 / 100","Pulling out: 0 / 100","Entrance lane: 0 / 100","Chain, all moving: 0/50, 0/100","Chain, only C: 0/0, 0/100"],
  lines:[["B hits A from behind, same lane: A stopped or moving forward → A 0%, B 100%.","s. 6 (2)"],["A turning right or left into a side road, private road or driveway → A 0%, B 100%.","s. 6 (3)"],["A moving forward into a parking place, right or left side → A 0%, B 100%.","s. 6 (4)"],["B leaving a parking place, A passing it → A 0%, B 100%.","s. 7 (2)"],["B entering from a private road or driveway, A passing, no signals or signs → A 0%, B 100%.","s. 7 (3)"],["Controlled-access road, B entering from an entrance lane → A 0%, B 100%.","s. 8"],["Chain reaction: each collision is judged on its own.","s. 9 (2)"],["All moving (A leads, B, then C): A–B → A 0%, B 50%; B–C → B 0%, C 100%.","s. 9 (3)"],["Only C moving: A–B → no one at fault; B–C → B 0%, C 100%.","s. 9 (4)"]]},
 {id:"adj",t:"Same direction, adjacent lanes",s:"Sections 10 and 11",tone:"a",one:"Side by side, lane changes, overtaking a turning car",
  keys:["Both on the line: 50 / 50","Can't tell where: 50 / 50","B changes lanes: 0 / 100","Left turn, B overtaking: 25 / 75","Driveway, B overtaking: 50 / 50","B passes stopped cars: 0 / 100","Pile-up: 50% each"],
  lines:[["Neither changes lanes, both on or over the centre line (sideswipe) → 50% each.","s. 10 (2)"],["Positions on the road can't be determined (sideswipe) → 50% each.","s. 10 (3)"],["B changing lanes → A 0%, B 100%.","s. 10 (4)"],["A turning left at an intersection, B overtaking A → A 25%, B 75%.","s. 10 (5)"],["A turning left at a private road or driveway, B overtaking A → 50% each.","s. 10 (6)"],["A turning left at a private road or driveway, B passing cars stopped behind A → A 0%, B 100%.","s. 10 (7)"],["Pile-up (three or more cars, adjacent lanes): each collision → 50% each.","s. 11 (2)"]]},
 {id:"opp",t:"Opposite directions",s:"Section 12",tone:"b",one:"Oncoming cars in adjacent lanes",
  keys:["Both on the line: 50 / 50","Can't tell where: 50 / 50","B over the line: 0 / 100","B turns left: 0 / 100","A overtaking, B pulls out: 0 / 100"],
  lines:[["Neither changes lanes, both on or over the centre (sideswipe) → 50% each.","s. 12 (2)"],["Positions on the road can't be determined (sideswipe) → 50% each.","s. 12 (3)"],["B over the centre line → A 0%, B 100%.","s. 12 (4)"],["B turns left into A's path → A 0%, B 100%.","s. 12 (5)"],["B leaving a parking place or a private road or driveway, A overtaking another car → A 0%, B 100%.","s. 12 (6)"]]},
 {id:"int",t:"Intersections",s:"Sections 13 to 15",tone:"b",one:"No signs, signs, and traffic signals",
  keys:["No signs: first in 0 / 100","Same time: right car 0%","Can't tell: 50 / 50","B ignores sign: 0 / 100","Both run stops: 50 / 50","All-way: first stop 0%","B ignores light: 0 / 100","Lights out = all-way"],
  lines:[["No signals or signs: A enters first → A 0%, B 100%.","s. 13 (2)"],["Same time, A to the right of B → A 0%, B 100%.","s. 13 (3)"],["Can't establish who entered first → 50% each.","s. 13 (4)"],["B fails to obey a stop, yield or similar sign, or flares or signals on the ground → A 0%, B 100%.","s. 14 (2)"],["Both fail to obey a stop sign → 50% each.","s. 14 (3)"],["Can't establish who failed to obey a stop sign → 50% each.","s. 14 (4)"],["All-way stop: A arrives first and stops → A 0%, B 100%.","s. 14 (5)"],["All-way stop: same time, both stop, A to the right of B → A 0%, B 100%.","s. 14 (6)"],["All-way stop: can't establish who arrived first → 50% each.","s. 14 (7)"],["B fails to obey a traffic signal → A 0%, B 100%.","s. 15 (2)"],["Can't establish whether either disobeyed a signal → 50% each.","s. 15 (3)"],["Signals not working → judged as an all-way stop.","s. 15 (4)"]]},
 {id:"lot",t:"Parking lots",s:"Section 16",tone:"other",one:"Thoroughfares, feeder lanes, parking spaces",
  keys:["Thoroughfare = road","Out of feeder lane: A 100%","Out of a space: A 100%"],
  lines:[["On a thoroughfare, fault is set as if it were a road.","s. 16 (2)"],["A leaving a feeder lane fails to yield to B on a thoroughfare → A 100%, B 0%.","s. 16 (3)"],["A leaving a parking space fails to yield to B on a feeder lane or thoroughfare → A 100%, B 0%.","s. 16 (4)"],["Thoroughfare: a main road into, through or out of the lot. Feeder lane: any other road in the lot.","s. 16 (5)"]]},
 {id:"oth",t:"Other circumstances",s:"Sections 17 to 19",tone:"other",one:"Parked cars, ignored signs, backing up, U-turns, doors",
  keys:["Parked: 0 / 100","Illegal stop, rural: A 100%","Ignores officer or sign: A 100%","Backing, U-turn, door: A 100%"],
  lines:[["A parked when B hits it → A 0%, B 100%.","s. 17 (1)"],["A illegally parked, stopped or standing outside a city, town or village → A 100%, B 0%.","s. 17 (2)"],["A fails to obey a police officer, a do not enter sign, a prohibited passing sign or a prohibited turn sign → A 100%, B 0%.","s. 18"],["A backing up, making a U-turn, or a door of A opened or left open → A 100%, B 0%.","s. 19"]]},
 {id:"off",t:"Charged with a driving offence",s:"Section 20",tone:"other",one:"When the rules step aside",
  keys:["Impaired or over limit","Indictable offence","Refused sample or test","Speeding 16+ km/h","Then: ordinary law"],
  lines:[["Driving offences, charged as a result of the incident: impaired; over the alcohol or drug limit; an indictable offence in operating the car; failing or refusing a breath or body sample; failing or refusing coordination tests or an evaluation; speeding by 16 km/h or more.","s. 20 (1)"],["If A's driver is charged and B is wholly or partly at fault under these rules: ordinary rules of law, not these rules.","s. 20 (2)"]]}];
// place the parts two by two, each pair as tall as its taller part (same text sizes as the map tool)
function mapLayout(){const w=470,wrap=(s,n)=>{const o=[];let l="";s.split(" ").forEach(x=>{if(l&&(l+" "+x).length>n){o.push(l);l=x}else l=l?l+" "+x:x});if(l)o.push(l);return o};
  const est=p=>{let yy=52+(wrap(p.t,Math.floor((w-48)/(34*.6))).length-1)*34*1.1+14+wrap(p.one,Math.floor((w-48)/12)).length*24*1.25,cx=24,cy=yy+20;
    p.keys.forEach(k=>{const cw=k.length*21*.52+26;if(cx+cw>w-24){cx=24;cy+=50}cx+=cw+10});return Math.ceil(cy+40+42)};
  let y=100;for(let i=0;i<MAP.length;i+=2){const a=MAP[i],b=MAP[i+1],h=Math.max(est(a),b?est(b):0);a.r=[20,y,470,h];if(b)b.r=[510,y,470,h];y+=h+20}
  return y}
const MAPH=mapLayout();

/* ================= remember strip ================= */
const REM=[
 ["0 / 100","The usual split: one driver 0%, the other 100%","ss. 6 to 19","b"],
 ["50 / 50","Can't tell where they were, who was first, or who ignored the sign or signal","10 (3), 12 (3), 13 (4), 14 (4), 14 (7), 15 (3)","a"],
 ["50 / 50","Both on the centre line, or both ran stop signs","10 (2), 12 (2), 14 (3)","a"],
 ["25 / 75","Only once: A turns left at an intersection, B overtakes","10 (5)","o"],
 ["50 / 50","A turns left into a driveway, B overtakes","10 (6)","a"],
 ["0 / 50","Chain, all moving: A–B (and B–C is 0 / 100)","9 (3)","o"],
 ["0 / 0","Chain, only C moving: no one at fault for A–B","9 (4)","o"],
 ["A 100%","A is the one at fault: out of a feeder lane or space, illegal stop outside town, ignored officer or sign, backing up, U-turn, door","16 (3), 16 (4), 17 (2), 18, 19","o"],
 ["Parked: 0%","A parked car that is hit: A 0%, the car that hits it (B) 100%","17 (1)","b"],
 ["Out of town: 100%","Illegally parked, stopped or standing outside a city, town or village and hit: that car (A) 100%, B 0%","17 (2)","o"],
 ["Right side","Same time: the car on the right is 0%","13 (3), 14 (6)","b"],
 ["Least","Two rules fit: the least fault wins","4 (1)","b"],
 ["100 + 0 → 50","Two cars, rules say 100% and 0%: deemed 50%","4 (2)","a"],
 ["16 km/h","Speeding by 16 km/h or more is a driving offence","20 (1) (f)","o"],
 ["Ignored","Weather, road, visibility, pedestrians, point of contact","s. 3","b"],
 ["Ordinary law","No rule fits, or a charged A and B partly at fault","5 (1), 20 (2)","a"]];

/* ================= practice questions ================= */
const QUIZ=[
 {q:"A is turning left at an intersection. B, behind it, pulls out to overtake A and they collide. How is the fault split?",o:["A 0%, B 100%","A 25%, B 75%","A 50%, B 50%","A 100%, B 0%"],a:1,
  yes:"Right: 25 / 75, the only split like it in the Reg.",no:"Not yet. Look at the steps.",
  steps:["Same direction, adjacent lanes: <b>s. 10</b>.","A turning left at an <b>intersection</b> while B overtakes to pass: <b>s. 10 (5)</b>.","A 25%, B 75%. (At a <b>driveway</b> it would be 50 / 50: s. 10 (6).)"]},
 {q:"Three cars in one lane are all moving: A leads, B is second, C third. B hits A and C hits B. What is B's fault for the collision with A?",o:["0%","50%","100%","Ordinary rules of law"],a:1,
  yes:"Right: 50%.",no:"Not yet. Look at the steps.",
  steps:["Three or more cars, same direction, same lane: a chain reaction, <b>s. 9 (1)</b>.","Each collision is judged on its own: <b>s. 9 (2)</b>.","All moving, A and B: A 0%, B <b>50%</b>: <b>s. 9 (3) (a)</b>.","B and C: B 0%, C 100%: <b>s. 9 (3) (b)</b>."]},
 {q:"Two rules apply to your insured's accident with one other car. Under one, your insured is 100% at fault; under the other, 0%. What is your insured's fault?",o:["0%, the least fault","50%","100%","Decided by the ordinary rules of law"],a:1,
  yes:"Right: deemed 50%.",no:"Not yet. Look at the steps.",
  steps:["Usually, when more than one rule applies, the one with the least fault wins: <b>s. 4 (1)</b>.","But with two cars, one rule at 100% and the other at 0%, the insured is deemed <b>50%</b> at fault: <b>s. 4 (2)</b>."]},
 {q:"Because of the accident, your insured (driver A) is charged with speeding 20 km/h over the limit. Under the rules, B would be partly at fault. How is your insured's fault set?",o:["By these rules, as usual","Your insured is 100% at fault","By the ordinary rules of law","50 / 50"],a:2,
  yes:"Right: the ordinary rules of law.",no:"Not yet. Look at the steps.",
  steps:["Speeding by <b>16 km/h or more</b>, charged as a result of the incident, is a driving offence: <b>s. 20 (1) (f)</b>.","A is charged, and B is wholly or partly at fault under the rules: <b>s. 20 (2) (a) and (b)</b>.","So fault is set by the <b>ordinary rules of law</b>, not these rules."]},
 {q:"In a parking lot, A pulls out of a parking space and doesn't yield to B, who is driving along a feeder lane. How is the fault split?",o:["A 0%, B 100%","A 50%, B 50%","A 100%, B 0%","Ordinary rules of law, because a parking lot is not a road"],a:2,
  yes:"Right: A 100%.",no:"Not yet. Look at the steps.",
  steps:["Parking lots have their own rules: <b>s. 16 (1)</b>.","A leaving a parking space fails to yield to B on a feeder lane or thoroughfare: <b>s. 16 (4)</b>.","A 100%, B 0%. (A feeder lane is any road in the lot other than a thoroughfare: s. 16 (5).)"]},
 {q:"It was snowing and the road was icy. A was stopped in its lane when B hit it from behind. How do the weather and the road change the split?",o:["They don't: A 0%, B 100%","B drops to 50%","Each driver 50%","The ordinary rules of law apply instead"],a:0,
  yes:"Right: weather and road conditions don't count.",no:"Not yet. Look at the steps.",
  steps:["Fault is set without looking at weather or road conditions: <b>s. 3 (a)</b>.","A stopped, hit from behind in the same lane: A 0%, B 100%: <b>s. 6 (2)</b>."]},
 {q:"At an intersection with no signs or signals, A and B enter at the same time. A is to the right of B. How is the fault split?",o:["A 0%, B 100%","A 100%, B 0%","A 50%, B 50%","A 25%, B 75%"],a:0,
  yes:"Right: the car on the right is not at fault.",no:"Not yet. Look at the steps.",
  steps:["No traffic signals or signs: <b>s. 13 (1)</b>.","Same time, A to the right of B: A 0%, B 100%: <b>s. 13 (3)</b>.","If no one can tell who entered first, it would be 50 / 50: s. 13 (4)."]},
 {q:"Outside any city, town or village, A is illegally stopped on the road. B hits it. How is the fault split?",o:["A 0%, B 100%","A 50%, B 50%","A 100%, B 0%","A 25%, B 75%"],a:2,
  yes:"Right: A 100%.",no:"Not yet. Look at the steps.",
  steps:["Other circumstances: <b>s. 17</b>.","A illegally parked, stopped or standing <b>outside a city, town or village</b>, hit by B: A 100%, B 0%: <b>s. 17 (2)</b>.","Compare: a car that is simply parked when hit is A 0%, B 100%: s. 17 (1)."]},
 {q:"Under s. 19, in which of these is the driver of car A 100% at fault and B not at fault, whatever B was doing?",o:["Only when A is backing up","Only when A is making a U-turn","Only when the driver or a passenger of A opens a door or leaves it open","In all three"],a:3,
  yes:"Right: all three.",no:"Not yet. Look at the steps.",
  steps:["<b>s. 19</b> lists three situations where A is 100% at fault and B 0%.","(a) A is backing up; (b) A is making a U-turn; (c) the driver of, or a passenger in, A opens the door or leaves it open: <b>s. 19 (a) to (c)</b>.","If another rule also applies and makes A 0%, s. 4 (2) can make it 50%: <b>s. 4 (2)</b>."]}];

/* ================= two short step-by-step explainers (XPL.mount) ================= */
const XS=[
 {id:"fdr-two-rules",title:"Two rules fit: which one counts?",sub:"FDR, section 4",about:"Least fault wins, except 100% vs 0%, which becomes 50%.",height:226,source:SRC,
  parts:{head:{kind:"text",size:"l"},car:{kind:"car",tone:"a"},who:{kind:"text",size:"s"},r1:{kind:"box",w:156,h:40,tone:"plain"},r2:{kind:"box",w:156,h:40,tone:"plain"},big:{kind:"text",size:"l"},sec:{kind:"text",size:"s"}},
  steps:[
   {say:"Sometimes more than one rule fits your insured's accident.",on:{head:[180,30,"Two rules fit"],car:[180,92],who:[180,124,"Your insured"],r1:[92,172,"Rule 1"],r2:[268,172,"Rule 2"]}},
   {say:"Only the rule that gives your insured the least fault applies. Section 4 (1).",on:{head:[180,30,"Least fault wins"],car:[180,92],who:[180,124,"Your insured"],r1:[92,172,"Rule 1: more","plain"],r2:[268,172,"Rule 2: less","b"],sec:[180,212,"s. 4 (1)"]}},
   {say:"One exception, when two cars are involved: one rule makes your insured 100% at fault, and the other 0%.",on:{head:[180,30,"100% vs 0%"],car:[180,92],who:[180,124,"Your insured"],r1:[92,172,"Rule 1: 100%","other"],r2:[268,172,"Rule 2: 0%","b"]}},
   {say:"Then your insured is deemed 50% at fault. Section 4 (2).",on:{head:[180,30,"Deemed 50%"],car:[180,92],who:[180,124,"Your insured"],big:[180,180,"50%","a"],sec:[180,212,"s. 4 (2)"]}}]},
 {id:"fdr-charged",title:"Charged with a driving offence",sub:"FDR, section 20",about:"When A is charged and B has some fault under the rules, the ordinary rules of law decide.",height:226,source:SRC,
  parts:{head:{kind:"text",size:"l"},cA:{kind:"car",tone:"a"},cB:{kind:"car",tone:"b"},nA:{kind:"text",size:"s"},nB:{kind:"text",size:"s"},ch:{kind:"box",w:150,h:36,tone:"other"},fb:{kind:"box",w:150,h:36,tone:"b"},
   l1:{kind:"text",size:"m"},l2:{kind:"text",size:"m"},l3:{kind:"text",size:"m"},l4:{kind:"text",size:"m"},res:{kind:"box",w:300,h:44,tone:"a"},sec:{kind:"text",size:"s"}},
  steps:[
   {say:"After the accident, the driver of car A is charged with a driving offence.",on:{head:[180,30,"A is charged"],cA:[110,106],nA:[110,140,"Car A"],ch:[110,180,"Charged"]}},
   {say:"That means, as a result of the incident: impaired driving, over the alcohol or drug limit, an indictable driving offence, failing or refusing a sample or tests, or speeding by 16 km/h or more. Section 20 (1).",
    on:{head:[180,30,"Driving offences"],l1:[180,74,"Impaired · over the limit"],l2:[180,104,"Indictable driving offence"],l3:[180,134,"Refused sample or tests"],l4:[180,164,"Speeding 16+ km/h","other"],sec:[180,206,"s. 20 (1) (a) to (f)"]}},
   {say:"And under these rules, car B's driver would be wholly or partly at fault.",on:{head:[180,30,"B has some fault"],cA:[110,106],nA:[110,140,"Car A"],ch:[110,180,"Charged"],cB:[250,106],nB:[250,140,"Car B"],fb:[250,180,"Some fault"]}},
   {say:"Then the insured's fault is not set by these rules. It is set by the ordinary rules of law. Section 20 (2).",on:{head:[180,30,"Ordinary rules of law"],cA:[110,106],nA:[110,140,"Car A"],cB:[250,106],nB:[250,140,"Car B"],res:[180,182,"Not these rules"],sec:[180,216,"s. 20 (2)"]}}]}];

function addCss(){if(!document.getElementById(P+"css")){const s=document.createElement("style");s.id=P+"css";s.textContent=CSS;document.head.appendChild(s)}}
/* ================= styles ================= */
const CSS=`
.${P}wrap{display:flex;flex-direction:column;gap:18px}
.${P}h{margin:0;font:800 20px var(--display)}
.${P}lead{margin:0;color:var(--muted);max-width:70ch}
.${P}sec{display:flex;flex-direction:column;gap:10px;scroll-margin-top:calc(var(--navh,110px) + 10px)}
.${P}box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px;min-width:0}
#${P}mapbox .omsvg{aspect-ratio:1000/${MAPH}}
.${P}svg{display:block;width:100%;max-width:540px;height:auto;margin:0 auto;border-radius:10px;border:1px solid var(--line);background:var(--ok-soft)}
.${P}gr{fill:var(--ok-soft)} .${P}rd{fill:var(--line)} .${P}lot{fill:var(--paper)} .${P}ramp{fill:none;stroke:var(--line);stroke-width:36}
.${P}edge{stroke:var(--muted);stroke-width:1.5} .${P}dash{stroke:var(--muted);stroke-width:2;stroke-dasharray:9 7} .${P}cl{stroke:var(--warn);stroke-width:1.6}
.${P}stall{stroke:var(--muted);stroke-width:1.2} .${P}sl{stroke:var(--ink);stroke-width:3;opacity:.55} .${P}vl{stroke:var(--warn);stroke-width:2.2;stroke-dasharray:7 5}
.${P}lab{fill:var(--ink);font-family:var(--body);font-weight:700;paint-order:stroke;stroke:var(--card);stroke-width:3px;stroke-linejoin:round}
.${P}mono,.${P}cbt.${P}mono{font-family:var(--mono)} .${P}cbt.${P}hot{fill:var(--c-auto);font-weight:800}
.${P}q{font:800 30px var(--display);fill:var(--bad);paint-order:stroke;stroke:var(--card);stroke-width:4px}
.${P}house{fill:var(--card);stroke:var(--muted);stroke-width:1.5} .${P}tree{fill:var(--ok);opacity:.35} .${P}snow{fill:var(--card);stroke:var(--muted);stroke-width:1.5}
.${P}stop{fill:var(--bad);stroke:var(--card);stroke-width:1.2} .${P}stopt{font:800 6.4px var(--body);fill:var(--card)} .${P}white{fill:var(--card)}
.${P}plate{fill:var(--card);stroke:var(--bad);stroke-width:1} .${P}platet{font:800 5.6px var(--body);fill:var(--bad)}
.${P}lh{fill:var(--ink)} .${P}loff{fill:var(--muted);opacity:.55} .${P}lr{fill:var(--bad);opacity:1} .${P}lg{fill:var(--ok);opacity:1}
.${P}xline{stroke:var(--bad);stroke-width:2.6;stroke-linecap:round} .${P}ring{fill:var(--card);stroke:var(--bad);stroke-width:2.6}
.${P}arrowk{fill:none;stroke:var(--ink);stroke-width:2.2} .${P}arrowkf{fill:var(--ink)}
.${P}sign{fill:var(--card);stroke:var(--ink);stroke-width:1.4} .${P}signt{font:800 7px var(--body);fill:var(--ink)}
.${P}cop{fill:var(--accent)} .${P}copa{stroke:var(--accent);stroke-width:3.4;stroke-linecap:round}
.${P}arr{fill:none;stroke-width:2.6;stroke-dasharray:6 5;stroke-linecap:round;opacity:.7} .${P}arrh{opacity:.85}
.${P}body{stroke:var(--card);stroke-width:1.3} .${P}gl{fill:var(--card);opacity:.85} .${P}gl2{opacity:.5} .${P}lamp{fill:var(--warn-soft)} .${P}door{stroke:var(--card);stroke-width:.8}
.${P}cb{fill:#fff;stroke:#15212c;stroke-width:1.5} .${P}ct{font:800 15px var(--display);fill:#15212c;pointer-events:none}
.${P}hit{fill:var(--bad);stroke:var(--card);stroke-width:1.5;opacity:0;transform:scale(.2);transform-box:fill-box;transform-origin:center;transition:opacity .15s ease,transform .3s cubic-bezier(.3,1.6,.5,1)}
.${P}hit.on{opacity:1;transform:none}
.${P}bd{opacity:0;transform:translateY(8px) scale(.7);transform-box:fill-box;transform-origin:center;transition:opacity .3s ease,transform .35s cubic-bezier(.3,1.5,.5,1)}
.${P}svg.on .${P}bd{opacity:1;transform:none}
.${P}bdr{stroke:var(--card);stroke-width:2} .${P}bdt{font-family:var(--display);font-weight:800;fill:var(--card)}
.${P}bds .${P}bdr{stroke:var(--ink);stroke-width:2.6} .${P}bdw .${P}bdr{fill:var(--card);stroke:var(--tc);stroke-width:2} .${P}bdw .${P}bdt{fill:var(--tc);font-weight:700}
.${P}hzg{fill:#f59e0b;opacity:.75;animation:${P}blink 1s steps(1,end) infinite} .${P}hzl{fill:#ffd166;stroke:#9a5b00;stroke-width:.8}
.${P}trl line{stroke-width:2.2;stroke-linecap:round;opacity:.8}
@keyframes ${P}blink{50%{opacity:.1}}
@keyframes ${P}arrive{from{transform:translate(var(--dx),var(--dy))}to{transform:none}}
@keyframes ${P}pop{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}
@keyframes ${P}tagin{from{opacity:0;transform:translateY(8px) scale(.7)}to{opacity:1;transform:none}}
.${P}sk .${P}arv{animation:${P}arrive .9s cubic-bezier(.25,.8,.35,1) both}
.${P}sk .${P}hit.on{animation:${P}pop .3s .85s both} .${P}sk.on .${P}bd{animation:${P}tagin .35s 1.1s both}
.${P}ico{fill:var(--card);stroke:var(--line);stroke-width:2} .${P}symf circle,.${P}symf rect,.${P}symf2{fill:var(--muted)} .${P}rain{stroke:var(--accent);stroke-width:2.2;stroke-linecap:round}
.${P}symr{fill:var(--line);stroke:var(--muted);stroke-width:1.2} .${P}ice{fill:none;stroke:var(--accent);stroke-width:2} .${P}fog{stroke:var(--muted);stroke-width:3.4;stroke-linecap:round}
.${P}symp{fill:none;stroke:var(--muted);stroke-width:3;stroke-linecap:round} .${P}tgt{fill:none;stroke:var(--bad);stroke-width:2} .${P}slash{stroke:var(--bad);stroke-width:4;stroke-linecap:round;opacity:.9}
.${P}cbox{fill:var(--card);stroke:var(--muted);stroke-width:1.6} .${P}cboxok{fill:var(--ok-soft);stroke:var(--ok);stroke-width:2.4} .${P}cboxres{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
.${P}cbt{fill:var(--ink);font-family:var(--body);font-weight:700} .${P}carrow{fill:none;stroke:var(--muted);stroke-width:2.4} .${P}carrowf{fill:var(--muted)}
.${P}brA{fill:none;stroke:var(--c-com);stroke-width:3} .${P}brC{fill:none;stroke:var(--c-auto);stroke-width:3} .${P}ldr{stroke:var(--muted);stroke-width:1.2;stroke-dasharray:3 3}
.${P}tabs{display:flex;flex-wrap:wrap;gap:6px}
.${P}tab{min-height:44px;padding:6px 12px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--ink);font:600 14px var(--body);cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.${P}tab b{font:700 12px var(--mono);color:var(--muted)} .${P}tab[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--card)} .${P}tab[aria-pressed="true"] b{color:inherit;opacity:.85}
.${P}tab:focus-visible,.${P}pick:focus-visible,.${P}box .btn:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.${P}top{display:flex;justify-content:space-between;align-items:baseline;gap:4px 10px;flex-wrap:wrap}
.${P}sn{font:700 15px var(--mono);color:var(--accent)} .${P}pos{font:600 13px var(--mono);color:var(--muted)}
.${P}tt{margin:0;font:800 19px var(--display)} .${P}ctx{margin:0;font-size:14px;color:var(--muted)} .${P}cap{margin:0;font-size:17px;line-height:1.45}
.${P}ill{margin:0;font-size:14px;color:var(--warn);background:var(--warn-soft);border-radius:8px;padding:6px 10px}
.${P}split{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.${P}split li{font:800 15px var(--display);border-radius:999px;padding:4px 12px;color:var(--card);background:var(--c)}
.${P}ctl{display:grid;grid-template-columns:1fr 1.4fr 1fr;gap:8px;max-width:440px} .${P}ctl .btn{min-height:44px;padding-left:6px;padding-right:6px} .${P}ctl .btn:disabled{opacity:.45}
.${P}rem{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
.${P}chip{--c:var(--c-hab);background:var(--card);border:1px solid var(--line);border-left:5px solid var(--c);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:3px;min-width:0}
.${P}chip.a{--c:var(--c-com)} .${P}chip.o{--c:var(--c-auto)}
.${P}chip b{font:800 22px var(--display);color:var(--c);line-height:1.1} .${P}chip span{font-size:14px;line-height:1.35} .${P}chip .xsec{font:600 12px var(--mono);color:var(--muted)}
.${P}gtop{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0;font:700 15px var(--mono);color:var(--muted)} .${P}gtop b{color:var(--ink)}
.${P}ask{margin:0;font:700 16px var(--display)}
.${P}picks{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;max-width:440px}
.${P}pick{min-height:48px;border:2px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);font:800 17px var(--display);cursor:pointer;padding:0}
.${P}pick[aria-disabled="true"]{cursor:default} .${P}pick.right{border-color:var(--ok);background:var(--ok-soft);color:var(--ok)} .${P}pick.wrong{border-color:var(--bad);background:var(--bad-soft);color:var(--bad)}
.${P}res{margin:0;font-size:16px;line-height:1.45} .${P}res:empty{display:none} .${P}res b.ok{color:var(--ok)} .${P}res b.no{color:var(--bad)}
.${P}qs{display:flex;flex-direction:column;gap:6px}
@media (prefers-reduced-motion:reduce){.${P}hit,.${P}bd{transition:none} .${P}hzg,.${P}sk .${P}arv,.${P}sk .${P}hit.on,.${P}sk.on .${P}bd{animation:none}}
/* most tested (task 264): chips, the crash, the A / B bars; on a phone all of it on one screen */
.${P}mt{gap:6px;padding:10px}
.${P}mtc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.${P}mtc button{min-height:44px;padding:4px 6px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink);font:700 14px/1.15 var(--body);cursor:pointer}
.${P}mtc button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--card)}
.${P}mtc button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.${P}mtp .${P}svg{max-height:40vh}
.${P}mtcap{margin:0;font:600 15px/1.3 var(--body);min-height:2.6em}
.${P}mtf{display:grid;gap:4px}
.${P}mtr{display:grid;grid-template-columns:26px 50px minmax(0,1fr);gap:8px;align-items:center;opacity:0;transform:translateY(-10px);transition:opacity .25s ease,transform .35s cubic-bezier(.3,1.5,.5,1)}
.${P}mt.on .${P}mtr{opacity:1;transform:none} .${P}mt.on .${P}mtr+.${P}mtr{transition-delay:.12s}
.${P}mtk{width:26px;height:24px;border-radius:8px;display:grid;place-items:center;color:var(--card);font:800 15px var(--display)}
.${P}mtt{position:relative;height:18px;border-radius:6px;background:var(--paper);border:1px solid var(--line);overflow:hidden}
.${P}mtt i{position:absolute;left:0;top:0;bottom:0;width:0;transition:width .6s ease .25s}
.${P}mtv{font:800 17px/24px var(--display);text-align:left;font-variant-numeric:tabular-nums}
.${P}mts{margin:0;font:700 14px var(--mono);color:var(--ink);text-align:center;min-height:1.3em}
@media (prefers-reduced-motion:reduce){.${P}mtr,.${P}mtt i{transition:none}}
`;

/* ================= the page ================= */
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function splitHTML(it){if(it.sp)return `<li style="--c:var(--accent)">${esc(it.sp)}</li>`;
  return Object.keys(it.f).map(k=>`<li style="--c:${COL[k]}">${k} ${it.f[k]}%</li>`).join("")}
const splitText=it=>it.sp||Object.keys(it.f).map(k=>`${k} ${it.f[k]}%`).join(", ");
const secNum=it=>parseInt(String(it.s).replace(/^s\. /,""),10);
// the browser item for a cited section: the same subsection, else the first rule of that section; -1 if the player has none
const nsec=s=>String(s).replace(/^s\.\s*/i,"").replace(/\s+/g,"").toLowerCase();
function fdrRule(sec){const n=nsec(sec),i=I.findIndex(x=>nsec(x.s)===n);if(i>=0)return i;const m=parseInt(n,10);return I.findIndex(x=>!x.card&&secNum(x)===m)}
window.FDR_RULE=sec=>{const i=fdrRule(sec);return i<0?null:I[i].s};   // for the checks: which rule a cite lands on
// a still of one rule's crash (its last frame, each car's % shown), for pictures elsewhere (pics.js: the "?" picture and cite popups).
// Exact subsection only ("10 (5)", "10(5)" or "s. 10 (5)"), and only rules drawn as a crash: null otherwise.
window.FDR_SKETCH=sec=>{const n=nsec(sec),it=I.find(x=>!x.card&&x.d&&nsec(x.s)===n);if(!it)return null;addCss();   // the sketch's styles, even before the Laws page is built
  const st=stage(it,{sketch:1});st.end();st.svg.classList.add("on");return {svg:st.svg.outerHTML,s:it.s,t:it.t,f:Object.assign({},it.f),ill:it.ill||null}};
window.FDR_SKETCHES=()=>I.filter(x=>!x.card&&x.d).map(x=>x.s);   // every rule drawn as a crash (for the checks, task 351)

function section(host,id,title){const s=el("section",P+"sec");s.id=id;const h=el("h3",P+"h");h.textContent=title;s.appendChild(h);host.appendChild(s);return s}

function browser(sec){
  const b=el("div",P+"box");b.setAttribute("role","group");b.setAttribute("aria-label","Rule browser");
  b.innerHTML=`<div class="${P}tabs" aria-label="Groups of rules">${GROUPS.map(g=>`<button type="button" class="${P}tab" data-g="${g.id}" aria-pressed="false"><b>${g.n}</b>${esc(g.t)}</button>`).join("")}</div>
<div class="${P}top"><span class="${P}sn"></span><span class="${P}pos"></span></div>
<h4 class="${P}tt"></h4><p class="${P}ctx"></p><div class="${P}pic"></div>
<p class="${P}cap" aria-live="polite"></p><ul class="${P}split" aria-label="Fault"></ul><p class="${P}ill" hidden></p>
<div class="${P}ctl"><button type="button" class="btn ghost" data-a="prev">Previous</button><button type="button" class="btn" data-a="play">Play</button><button type="button" class="btn ghost" data-a="next">Next</button></div>`;
  sec.appendChild(b);
  const q=s=>b.querySelector(s),pic=q("."+P+"pic"),playB=q('[data-a="play"]');let k=0,st=null;
  function show(i,auto){if(st)st.stop();k=Math.max(0,Math.min(I.length-1,i));const it=I[k];
    b.querySelectorAll("."+P+"tab").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.g===it.g)));
    q("."+P+"sn").textContent=it.card?it.s:"s. "+it.s;q("."+P+"pos").textContent=`${k+1} of ${I.length}`;q("."+P+"tt").textContent=it.t;
    const n=secNum(it),c=!it.card&&CTX[n];q("."+P+"ctx").textContent=c||"";q("."+P+"ctx").hidden=!c;
    q("."+P+"cap").textContent=it.cap;
    const sp=q("."+P+"split");sp.innerHTML=it.f?splitHTML(it):"";sp.hidden=!it.f;
    const il=q("."+P+"ill");il.textContent=it.ill||"";il.hidden=!it.ill;
    pic.innerHTML="";
    if(it.card){st=null;const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 360 240");svg.setAttribute("class",P+"svg");svg.setAttribute("role","img");svg.setAttribute("aria-label",it.t+". "+it.cap);svg.innerHTML=it.svg();pic.appendChild(svg);playB.disabled=true;playB.textContent="Play"}
    else{st=stage(it);st.svg.setAttribute("aria-label",`${it.t}. ${it.cap} Fault: ${splitText(it)}.`);pic.appendChild(st.svg);playB.disabled=false;
      if(auto&&!RM()){st.play();playB.textContent="Replay"}else{st.end();playB.textContent="Replay"}}
    q('[data-a="prev"]').disabled=k===0;q('[data-a="next"]').disabled=k===I.length-1}
  b.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;
    if(t.dataset.g){show(I.findIndex(x=>x.g===t.dataset.g),true);return}
    const a=t.dataset.a;if(a==="prev")show(k-1,true);else if(a==="next")show(k+1,true);else if(a==="play"&&st){st.play();playB.textContent="Replay"}});
  b.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||!e.target.closest("."+P+"ctl"))return;
    if(e.key==="ArrowRight"){e.preventDefault();show(k+1,true)}else if(e.key==="ArrowLeft"){e.preventDefault();show(k-1,true)}});
  // first look: the rear-end rule, at its end state with the badges
  show(I.findIndex(x=>x.k==="6-2"),false);
  // a cite elsewhere ("Reg. 668, s. 10 (2)") opens this page at that rule's crash
  const lw=sec.closest("details.lwdet");if(lw)lw.addEventListener("law:sec",e=>{const i=fdrRule(e.detail);if(i>=0)show(i,false)});
  const det=sec.closest("details");if(det)det.addEventListener("toggle",()=>{if(!det.open&&st)st.stop()})}

function game(sec){
  const ROUND=15,pool=I.filter(x=>x.game);
  const b=el("div",P+"box");b.setAttribute("role","group");b.setAttribute("aria-label","Guess the fault");
  b.innerHTML=`<p class="${P}gtop"><span class="${P}gpos"></span><span>Score: <b class="${P}gsc">0</b></span></p>
<p class="${P}ctx"></p><div class="${P}pic"></div><p class="${P}cap"></p>
<p class="${P}ask" id="${P}ask">How much of the fault is A's?</p>
<div class="${P}picks" role="group" aria-labelledby="${P}ask">${[0,25,50,75,100].map(v=>`<button type="button" class="${P}pick" data-v="${v}" aria-label="A ${v}%">${v}%</button>`).join("")}</div>
<p class="${P}res" aria-live="polite"></p>
<div class="${P}ctl"><button type="button" class="btn ghost" data-a="again">Watch again</button><button type="button" class="btn" data-a="next" hidden>Next situation</button></div>`;
  sec.appendChild(b);
  const q=s=>b.querySelector(s),pic=q("."+P+"pic"),res=q("."+P+"res"),nextB=q('[data-a="next"]');
  let list=[],n=0,score=0,done=false,st=null;
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function start(){list=shuffle(pool.slice()).slice(0,ROUND);n=0;score=0;load()}
  function load(){if(st)st.stop();done=false;const it=list[n];
    q("."+P+"gpos").textContent=`Situation ${n+1} of ${list.length}`;q("."+P+"gsc").textContent=`${score} of ${n}`;
    const c=CTX[secNum(it)];q("."+P+"ctx").textContent=c?c.replace(/^s\. [\d ()]+: /,"").replace(/^./,m=>m.toUpperCase()):"";
    q("."+P+"cap").textContent=it.cap;res.innerHTML="";nextB.hidden=true;nextB.textContent=n===list.length-1?"See your score":"Next situation";
    b.querySelectorAll("."+P+"pick").forEach(p=>{p.className=P+"pick";p.removeAttribute("aria-disabled")});
    st=stage(it,{badges:false});st.svg.setAttribute("aria-label",it.cap);pic.innerHTML="";pic.appendChild(st.svg);st.play()}
  function pick(v,btn){if(done)return;done=true;const it=list[n],ok=v===it.f.A;if(ok)score++;
    b.querySelectorAll("."+P+"pick").forEach(p=>{p.setAttribute("aria-disabled","true");if(+p.dataset.v===it.f.A)p.classList.add("right")});if(!ok)btn.classList.add("wrong");
    st.reveal();st.svg.setAttribute("aria-label",`${it.cap} Fault: ${splitText(it)}.`);
    res.innerHTML=`<b class="${ok?"ok":"no"}">${ok?"Right.":"Not this time."}</b> <span class="xsec">s. ${esc(it.s)}</span>: A ${it.f.A}%, B ${it.f.B}%. ${esc(it.why)}`;
    q("."+P+"gsc").textContent=`${score} of ${n+1}`;nextB.hidden=false;nextB.focus({preventScroll:true})}
  function finish(){if(st)st.stop();pic.innerHTML="";q("."+P+"ctx").textContent="";q("."+P+"cap").textContent="";
    q("."+P+"gpos").textContent="Round over";res.innerHTML=`<b class="ok">You got ${score} of ${list.length}.</b> Each answer cites its section; scores are not saved.`;
    nextB.hidden=false;nextB.textContent="Play a new round";n=-1;
    b.querySelectorAll("."+P+"pick").forEach(p=>p.setAttribute("aria-disabled","true"))}
  b.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;
    if(t.dataset.v!=null){if(t.getAttribute("aria-disabled")!=="true")pick(+t.dataset.v,t);return}
    if(t.dataset.a==="again"&&st&&n>=0)st.play();
    if(t.dataset.a==="next"){if(n<0){start();return}if(n<list.length-1){n++;load()}else finish()}});
  start()}

/* ================= most tested: six crashes on one screen (task 264) =================
   Only the rule keys and the chip names are new: each crash, caption, % and section is the rule's own entry above. */
const TOP=[["6-2","Rear-end"],["10-5","Left turn + pass"],["12-5","Oncoming left"],["15-2","Red light"],["17-1","Parked"],["19-a","Backing"]];
function mostTested(sec){
  const items=TOP.map(([k,n])=>({it:I.find(x=>x.k===k),n})).filter(x=>x.it&&x.it.f);
  const b=el("div",P+"box "+P+"mt");
  b.innerHTML=`<div class="${P}mtc" role="group" aria-label="Crash">${items.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="false">${esc(x.n)}</button>`).join("")}</div>
<div class="${P}mtp"></div><p class="${P}mtcap" aria-live="polite"></p>
<div class="${P}mtf" role="group" aria-label="Fault">${["A","B"].map(c=>`<div class="${P}mtr" data-c="${c}"><b class="${P}mtk" style="background:${COL[c]}">${c}</b><b class="${P}mtv"></b><span class="${P}mtt"><i style="background:${COL[c]}"></i></span></div>`).join("")}<p class="${P}mts"></p></div>`;
  sec.appendChild(b);
  const q=s=>b.querySelector(s),pic=q("."+P+"mtp");let st=null,tm=0,k=0;
  function bars(it,on){b.querySelectorAll("."+P+"mtr").forEach(r=>{const v=it.f[r.dataset.c];r.querySelector("i").style.width=on?v+"%":"0";r.querySelector("."+P+"mtv").textContent=on?v+"%":""});
    b.classList.toggle("on",on);q("."+P+"mts").textContent=on?"Reg. 668, s. "+it.s:""}
  function show(i,auto){clearTimeout(tm);if(st)st.stop();k=i;const it=items[i].it;
    b.querySelectorAll("."+P+"mtc button").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.i===i)));
    q("."+P+"mtcap").textContent=it.cap;
    st=stage(it,{badges:false});st.svg.setAttribute("aria-label",`${it.t}. ${it.cap} Fault: ${splitText(it)}. Reg. 668, s. ${it.s}.`);pic.innerHTML="";pic.appendChild(st.svg);
    if(!auto||RM()){st.end();bars(it,true);return}
    bars(it,false);st.play();tm=setTimeout(()=>bars(it,true),2600)}   // the bars drop in once the crash has played (stage: 2.4 s)
  b.addEventListener("click",e=>{const t=e.target.closest("."+P+"mtc button");if(t)show(+t.dataset.i,true)});
  show(0,false);
  const det=sec.closest("details");if(det)det.addEventListener("toggle",()=>{if(!det.open){clearTimeout(tm);if(st)st.stop()}})}

function render(host){
  addCss();
  const XP=window.XPL;const w=el("div",P+"wrap");host.appendChild(w);
  w.appendChild(el("p",P+"lead",`An insurer sets its own insured's fault % with these rules (s. 2 (1)). In every rule, <b style="color:var(--c-com)">A</b> and <b style="color:var(--c-hab)">B</b> are the cars the rule names, and a split like 0 / 100 reads A / B.`));

  // 0. the most tested crashes, one screen (task 264)
  mostTested(section(w,P+"top","Most tested: who is at fault?"));

  // 1. the map
  const m=section(w,P+"map","The whole Reg. on one page");
  const mb=el("div");mb.id=P+"mapbox";m.appendChild(mb);
  if(XP&&XP.TOOLS&&XP.TOOLS.oapmap){XP.TOOLS.oapmap(mb,{parts:MAP});
    const t=mb.querySelector(".omtitle");if(t)t.textContent="Fault Determination Rules on one page";
    const sv=mb.querySelector(".omsvg");if(sv)sv.setAttribute("aria-label","Map of the Fault Determination Rules. Choose a part to zoom in.");
    const wb=mb.querySelector('[data-m="all"]');if(wb)wb.textContent="Whole Reg.";
    dispatchEvent(new Event("resize"))}

  // 2. remember
  const r=section(w,P+"remember","Remember");
  r.appendChild(el("div",P+"rem",REM.map(([v,t,s,c])=>`<div class="${P}chip ${c}"><b>${esc(v)}</b><span>${esc(t)}</span><span class="xsec">${esc(s)}</span></div>`).join("")));

  // 3. every rule as a crash
  const br=section(w,P+"rules","Every rule as a crash");
  br.appendChild(el("p","xhint","Pick a group or step through with Previous and Next (or the arrow keys). Each crash plays, then shows each car's %. Dashed arrows show where each car was going."));
  browser(br);

  // 4. the game
  const gm=section(w,P+"game","Guess the fault");
  gm.appendChild(el("p","xhint","Watch the crash, then pick A's fault %. 15 situations at random; your score is not saved."));
  game(gm);

  // 5. step by step
  if(XP&&XP.mount){const sx=section(w,P+"steps","Step by step: two rules about the rules");XS.forEach(x=>{const h=el("div");sx.appendChild(h);XP.mount(h,x)})}

  // 6. questions
  if(XP&&XP.quiz){const qz=section(w,P+"quiz","Practice questions");QUIZ.forEach(z=>{const h=el("div",P+"box "+P+"qs");qz.appendChild(h);XP.quiz(h,z)})}
}

LAWS.add({id:"fdr",n:"1",title:"Fault Determination Rules",sub:"R.R.O. 1990, Reg. 668",
 about:"Who is at fault, and by how much: every rule drawn as a crash with each car's %, a guess-the-fault game and a map.",
 source:SRC,
 search:[
  {t:"Most tested fault rules: rear-end, left turn, red light, parked, backing",a:"Six crashes animated, each car's % and the section",at:"#"+P+"top"},
  {t:"Fault Determination Rules: every rule as a crash",a:"Sections 6 to 19 animated, each car's % shown",at:"#"+P+"rules"},
  {t:"Guess the fault",a:"Watch a crash, pick A's %, see the section",at:"#"+P+"game"},
  {t:"Fault rules on one page",a:"Zoomable map of Reg. 668, sections 1 to 20",at:"#"+P+"map"},
  {t:"Fault rules: numbers to remember",a:"0 / 100, 50 / 50, 25 / 75 (s. 10 (5)), 16 km/h (s. 20 (1) (f))",at:"#"+P+"remember"},
  {t:"Chain reaction fault (FDR s. 9)",a:"All moving: A 0%, B 50%; B–C: C 100%. Only C moving: A–B no fault",at:"#"+P+"rules"},
  {t:"Charged with a driving offence (FDR s. 20)",a:"Impaired, over the limit, refused a sample, 16 km/h or more: ordinary rules of law",at:"#"+P+"steps"},
  {t:"Two rules apply: least fault, 100 vs 0 = 50% (FDR s. 4)",a:"Least fault wins; 100% and 0% make 50%",at:"#"+P+"steps"},
  {t:"Parking lot fault (FDR s. 16)",a:"Thoroughfare = road; leaving a feeder lane or space without yielding: A 100%",at:"#"+P+"rules"}],
 render,
 _data:{I,MAP,MAPH,QUIZ,XS,REM,GROUPS,CSS,stagePose:pose,badges,carBox,obstacles,stage}});
})();
