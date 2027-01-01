/* Unfinished mocks are saved by question id (task 478), under "ribo-mock-save": {v,set,ids,orders,ans,picks,flags,cur,ms,end,done,armed,notes}.
   Until then they were saved under "ribo-mock-run" by the question's place in the list, and the list changed between versions. convert() turns such a
   save into ids. An answer is kept only when it is certain which question it was given to:
   - A random mock draws 29/29/29/23/5 by subject. A list that was live and doesn't give that mix for the saved places can't be the one it was made
     from. The lists that are left must all have the same question at a place; if they don't, that place comes back empty (id null).
   - A fixed mock has always had the same question in each slot, except the slots in SLOTS.
   - The weak-topics mock kept its own list of ids.
   - An answer to an option whose text has changed since (CHANGED) is cleared: the learner didn't pick what stands there now.
   - A save made by v301, the last version that saved by place, keeps everything: only its own list counts, and only what changed since it (LAST).
     The save doesn't name its version, so three things must agree: it was started (end - ms, never moved) after v301 went live, with minutes to spare
     for the web cache; the mark that every page since v300 leaves at its load is there; and a random mock's mix fits v301's list. What that can't see:
     a tab open since before v301 that starts a new mock after it, in a browser that has also loaded v300 or v301.
   - If today's questions or options are not the ones the table was made for (the fingerprints), or if more than
     MANY questions are uncertain (an old list fits by chance too, and that would be another mock), convert() gives null: the save stays as it is and the mock page says so (mockUnsure in index.html).
   A save by id also keeps a hash of each picked option's text (picks), so a later change of the options is seen too (mockRead in index.html).
   LISTS, FP and CHANGED are made from the git history: after a change of the questions or options run
   node tools/mock-places.mjs again. A mock ends after 3 hours, so this file is only needed for a while. */
(function(){
const MIX={gen:29,auto:29,hab:29,com:23,trv:5};
const FROM=Date.UTC(2026,11,22,22,35),MARK="ribo-swap457";   // v301 went live at 22:22:28 UTC
const MANY=10;
const SLOTS={exam3:[67],exam4:[22],exam5:[34,110]};
/* one line for each list that was live: how many questions, runs "from+shift" to today's place, then the places whose question is gone, with its subject */
// table:start
const LISTS=[
"500|0+0 166+485 167+0 292+2 452+200 453+2|24:auto 33:auto 105:auto 108:auto 115:auto 116:auto 118:auto 130:hab 225:gen 245:auto 249:auto 260:auto 271:auto 315:auto 316:auto 317:auto 319:auto",
"624|0+0 166+485 167+0 292+2 452+200 453+2 500+16|24:auto 33:auto 105:auto 108:auto 115:auto 116:auto 118:auto 130:hab 225:gen 245:auto 249:auto 260:auto 271:auto 315:auto 316:auto 317:auto 319:auto 551:auto",
"631|0+0 166+485 167+0 292+2 452+200 453+2 500+16|24:auto 33:auto 105:auto 108:auto 115:auto 116:auto 118:auto 130:hab 225:gen 245:auto 249:auto 260:auto 271:auto 315:auto 316:auto 317:auto 319:auto 551:auto",
"631|0+0 166+485 167+0 292+2 452+200 453+2 500+16|24:auto 105:auto 108:auto 115:auto 116:auto 118:auto 130:hab 225:gen 245:auto 249:auto 260:auto 271:auto 315:auto 316:auto 317:auto 319:auto 551:auto",
"631|0+0 166+485 167+0 292+2 452+200 453+2 500+16|24:auto 115:auto 116:auto 118:auto 130:hab 225:gen 260:auto 315:auto 317:auto 319:auto 551:auto",
"641|0+0 166+485 167+0 292+2 452+200 453+2 510+6|24:auto 115:auto 116:auto 118:auto 130:hab 225:gen 260:auto 315:auto 317:auto 319:auto 561:auto",
"641|0+0 166+485 167+0 292+2 452+200 453+2 510+6|24:auto 115:auto 116:auto 118:auto 260:auto 315:auto 317:auto 319:auto 561:auto",
"641|0+0 166+485 167+0 292+2 452+200 453+2 510+6|24:auto 116:auto 118:auto 315:auto 317:auto 319:auto 561:auto",
"644|0+0 166+485 167+0 292+2 452+200 453+2 513+3|24:auto 116:auto 118:auto 317:auto 319:auto 564:auto",
"645|0+0 166+485 167+0 292+2 452+200 453+2|24:auto 116:auto 118:auto 317:auto 319:auto 565:auto",
"647|0+0 166+485 167+0 454+198 455+0|24:auto 116:auto 118:auto 319:auto 321:auto 567:auto",
"647|0+0 166+485 167+0 454+198 455+0|",
"653|0+0|"];
const FP={"n":684,"Q":"156ga4a","exam1":"1mxcn3l","exam2":"x3xy4b","exam3":"1gnma5n","exam4":"xzc96s","exam5":"1mwxzdo","gaps":"8tquce"};
const CHANGED="10tqih0:1 10tqih0:3 1108oc7:1 11vwuki:0 11vwuki:1 1447ixq:0 14bd1mn:0 14bd1mn:1 14wdg2l:1 154r9ns:0 1570zns:0 15ytyu:1 1615cf0:2 16k5fg7:1 16s8ycg:1 16sl1xj:1 17ip722:2 17tyy4t:2 17u148s:1 17u148s:3 19ceibt:0 1apmqbl:2 1bbh3il:0 1drsigw:0 1drsigw:1 1eh6s7u:0 1fkk4k3:2 1g7vwo5:0 1gho9ya:0 1gho9ya:1 1ix44o1:3 1kjn0zs:1 1l0igzb:3 1l9qjk5:0 1l9qjk5:1 1m6xpqe:2 1menq61:3 1nz7bbg:1 1ofouul:1 1onkixq:1 1owhded:3 1p1r9tt:1 1t58p9e:2 1t58p9e:3 1thr1jm:2 1un53mh:1 1vb4pum:2 1vejht4:1 1wl2n7j:2 1yuaykt:1 6tq6vo:1 9ooieb:3 a1g6ny:0 adc5sw:2 bcxgxb:3 cr8zg9:1 ddc19y:3 f9sdhg:2 feemw:1 hyrqlt:1 hzd9p0:1 i6lj9t:2 iuhi09:1 jamun7:3 k5gsmy:1 ktnkqv:1 l21xqx:1 mnbk2i:1 omw8m6:1 opdubq:0 qtqmg1:1 qy0zan:1 v5ex94:0 v5ex94:1 v5ex94:2 v5ex94:3 xhhdgz:1".split(" ");
const LAST={"changed":["10tqih0:1","10tqih0:3","16k5fg7:1","16s8ycg:1","1drsigw:0","1drsigw:1","1nz7bbg:1","1ofouul:1","1onkixq:1","1yuaykt:1","bcxgxb:3"],"slots":{}};
// table:end
const hash=s=>{let h=5381;for(let k=0;k<s.length;k++)h=((h<<5)+h+s.charCodeAt(k))>>>0;return h.toString(36)};
const print=(qs,n)=>hash(qs.slice(0,n).map(q=>q.id+q.d[0]+q.o.join("|")).join(" "));
function list(line,Q){const [n,runs,gone]=line.split("|"),at=Array(+n).fill(null);
  runs.trim().split(" ").forEach((r,k,all)=>{const [from,shift]=r.split(/(?=[+-])/).map(Number),to=k+1<all.length?parseInt(all[k+1],10):+n;for(let x=from;x<to;x++)at[x]={id:Q[x+shift].id,d:Q[x+shift].d}});
  (gone||"").trim().split(" ").filter(Boolean).forEach(g=>{const [x,d]=g.split(":");at[+x]={id:null,d}});return at}
/* the lists a random mock can have been drawn from */
function possible(qs,Q){if(print(Q,FP.n)!==FP.Q)return[];
  return LISTS.map(l=>list(l,Q)).filter(at=>{const c={};for(const x of qs){if(!at[x])return false;c[at[x].d]=(c[at[x].d]||0)+1}return Object.keys(MIX).every(d=>c[d]===MIX[d])})}
const ok=r=>!!r&&Array.isArray(r.qs)&&r.qs.length>0&&["orders","ans","flags"].every(k=>Array.isArray(r[k])&&r[k].length===r.qs.length)&&r.qs.every(x=>Number.isInteger(x)&&x>=0)&&new Set(r.qs).size===r.qs.length&&r.end>0;
const last=r=>{try{return r.end-r.ms>=FROM&&!!localStorage.getItem(MARK)}catch(e){return false}};
/* old: the save by place. Q: the practice list, sets: the fixed mocks, weak: "ribo-weak-set". Gives the save by id, or null if it isn't a mock's save or too little in it is certain */
function convert(old,Q,sets,weak){if(!ok(old))return null;const n=old.qs.length;let ids,v301=last(old);
  if(old.set==="weak"){const w=weak&&Array.isArray(weak.ids)&&weak.ids.length===n&&Math.abs(weak.t-(old.end-old.ms))<60000?weak.ids:null;ids=old.qs.map(x=>w&&w[x]||null)}
  else if(old.set){const src=sets[old.set]&&sets[old.set].q;if(!src)return null;const sure=print(src,src.length)===FP[old.set],off=(v301?LAST.slots:SLOTS)[old.set]||[];ids=old.qs.map(x=>sure&&src[x]&&!off.includes(x)?src[x].id:null)}
  else{let L=possible(old.qs,Q);const end=L[L.length-1];v301=v301&&!!end&&end.length===parseInt(LISTS[LISTS.length-1],10);if(v301)L=[end];
    ids=old.qs.map(x=>L.length&&L.every(at=>at[x].id===L[0][x].id)?L[0][x].id:null)}
  if(!ids.some(Boolean)||ids.filter(id=>!id).length>MANY)return null;
  const {qs,swap417,...rest}=old,ans=old.ans.map(a=>a===undefined?null:a),blank=[];
  ids.forEach((id,k)=>{if(id&&ans[k]!==null&&(v301?LAST.changed:CHANGED).includes(id+":"+ans[k])){ans[k]=null;blank.push(k)}});
  return {...rest,v:1,set:old.set||null,ids,ans,blank}}
window.MOCKSAVE={KEY:"ribo-mock-save",OLD:"ribo-mock-run",convert,possible,list,print,hash,LISTS,FP,SLOTS,CHANGED,LAST,FROM,MARK};
})();
