/* Weak-topics mock (task 226): a 40-question, 1-hour timed mock, built in the browser from the student's own saved answers
   (ribo-stats in this browser: practice rounds and finished mocks). Nothing is sent anywhere; no question is new.
   Picked in this order:
   1. questions answered wrong and not yet right twice in a row ("My mistakes"), most misses first: up to 24;
   2. Practice questions on the student's weakest topic-map items (Progress, "Your weakest spots"), ones not seen yet first;
   3. the hard-topics drill's blocks, then the area with the lowest accuracy.
   Steps 2 and 3 draw from the Practice bank only, so a full mock the student hasn't taken keeps its questions unseen.
   With no saved answers there is nothing to build from: only step 3 runs, and the "Before you start" page says so. */
(()=>{
const N=40,MISS=24,MIN=60;
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
function plan(){
  const pick=[],has=new Set(),add=(q,from)=>{if(!q||has.has(q.id)||pick.length>=N)return;has.add(q.id);pick.push(q);q=needsReview(q)?"miss":from;n[q]++;return true};
  const n={miss:0,spot:0,hard:0,fill:0},answered=Object.keys(stats).length;   // a missed question counts as "miss" whichever step picked it
  const open=allQs().filter(needsReview).sort((a,b)=>stats[b.id].w-stats[a.id].w||stats[b.id].l-stats[a.id].l);
  open.slice(0,MISS).forEach(q=>add(q,"miss"));
  // weakest spots, one question from each in turn: not seen yet first, then the ones with the shortest run of right answers
  const run=q=>{const s=stats[q.id];return s?s.k+1:0};
  const spots=(typeof weakSpots==="function"?weakSpots():[]).map(w=>({label:w.label,n:0,qs:shuffle(w.pq.slice()).sort((a,b)=>run(a)-run(b))}));
  for(let more=true;more&&pick.length<N;){more=false;spots.forEach(sp=>{while(sp.qs.length){const q=sp.qs.shift(),miss=needsReview(q);if(add(q,"spot")){if(!miss)sp.n++;more=true;break}}})}
  const spotNames=spots.filter(s=>s.n).map(s=>s.label);
  if(pick.length<N)weakPool(20).forEach(q=>add(q,"hard"));
  if(pick.length<N)smartPool().forEach(q=>add(q,"fill"));
  return{q:shuffle(pick),nMiss:n.miss,openAll:open.length,nSpot:n.spot,spotNames,nHard:n.hard,nFill:n.fill,answered}}
/* the "Before you start" paragraph: where these questions come from, in the numbers of this build */
function describe(p){
  const hard=list(WEAK.map(w=>w[0].replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase())));
  if(!p.answered)return `<b>No answers are saved on this device yet</b>, so this one can't use your mistakes. It has ${p.nHard} questions from the hard-topics drill (${esc(hard)}) and ${p.nFill} across the five exam areas. Do a practice round or a mock first: the next one is then built from your own wrong answers.`;
  const parts=[];
  if(p.nMiss)parts.push(`<b>${p.nMiss} question${p.nMiss===1?"":"s"} you got wrong</b> and haven't yet answered right twice in a row${p.openAll>p.nMiss?` (the most-missed of your ${p.openAll})`:""}`);
  if(p.nSpot)parts.push(`<b>${p.nSpot} more on your weakest topic${p.spotNames.length===1?"":"s"}</b>: ${esc(list(p.spotNames))}`);
  if(p.nHard)parts.push(`${p.nHard} from the hard-topics drill (${esc(hard)})`);
  if(p.nFill)parts.push(`${p.nFill} from the area${p.nMiss||p.nSpot?"s":""} where your score is lowest and questions you haven't seen`);
  return `Built just now from your answers saved on this device, in practice and in mocks: ${parts.join("; ")}. ${p.nMiss?"":"You have no open mistakes right now. "}New questions come from the Practice bank only, so a full mock you haven't taken stays unseen. Each start builds a new one.`}
/* the one line above Start: what this build holds, in numbers; the full account (describe) is under "How it works" */
function brief(p){
  if(!p.answered)return "<b>No answers saved on this device yet.</b> This build uses the hard topics and all five areas.";
  const rest=p.nHard+p.nFill,parts=[];
  if(p.nMiss)parts.push(`<b>${p.nMiss} you got wrong</b>`);
  if(p.nSpot)parts.push(`${p.nSpot} on your weakest topics`);
  if(rest)parts.push(`${rest} from the hard topics and your lowest area`);
  return `This build: ${list(parts)}.`}
window.WEAKMOCK={N,MISS,MIN,plan,describe,brief};
})();
/* the mock list may already be on screen (drawn before this file loaded): draw it again, now with the weak-topics button */
if(document.querySelector("#mockUI #mSets")&&!document.querySelector("#mockUI #mWeak")&&typeof mockIntro==="function")mockIntro();
