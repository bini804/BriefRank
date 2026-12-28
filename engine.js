'use strict';
const stop=new Set('a an the and or in on into of to for from is are was were as it that this at by with be have has had their they its'.split(' '));

function splitText(text) {
  const rows=text.trim().split(/\n+|(?<=[.!?])\s+/u).map(x=>x.trim()).filter(Boolean);
  if(!rows.length||rows.length>100||text.length>15000)
    throw Error('Use 1–100 sentences and at most 15,000 characters.');
  return rows;
}

function vectors(rows) {
  const df=new Map();
  const terms=rows.map(row=>{
    const counts=new Map();
    for(const w of row.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[]) {
      if(!stop.has(w)) counts.set(w,(counts.get(w)||0)+1);
    }
    for(const w of counts.keys()) df.set(w,(df.get(w)||0)+1);
    return counts;
  });
  // Smoothed inverse document frequency with sentences as documents.
  for(const counts of terms) {
    let sum=0;
    for(const [w,n] of counts) {
      const value=(1+Math.log(n))*(1+Math.log((1+rows.length)/(1+df.get(w))));
      counts.set(w,value);
      sum+=value*value;
    }
    for(const [w,value] of counts) counts.set(w,value/Math.sqrt(sum));
  }
  return terms;
}
function cosine(a,b) {
  let total=0;
  for(const [w,x] of a) total+=x*(b.get(w)||0);
  return Math.min(1,total);
}
function rank(weights) {
  const n=weights.length;
  const sums=weights.map(row=>row.reduce((s,w)=>s+w,0));
  let scores=weights.map(()=>1/n);
  for(let iteration=1;iteration<=160;iteration++) {
    const next=scores.map(()=>0.15/n);
    for(let i=0;i<n;i++) for(let j=0;j<n;j++)
      next[j]+=.85*scores[i]*(sums[i]?weights[i][j]/sums[i]:1/n);
    const delta=next.reduce((d,v,i)=>d+Math.abs(v-scores[i]),0);
    scores=next;
    if(delta<1e-9) break;
  }
  return scores;
}
function summarize(text,count=3,penalty=.5) {
  if(!Number.isInteger(count)||count<1||count>100||!(penalty>=0&&penalty<=1))
    throw Error('Choose a sentence count from 1 to 100 and a penalty from 0 to 1.');
  const rows=splitText(text),terms=vectors(rows);
  const weights=terms.map((a,i)=>terms.map((b,j)=>i===j?0:cosine(a,b)));
  const scores=rank(weights),peak=Math.max(...scores);
  const picks=[],selected=new Set();
  // Penalize overlap with the most similar already selected sentence.
  while(picks.length<Math.min(count,rows.length)) {
    let best;
    scores.forEach((s,i)=>{
      if(selected.has(i)) return;
      const overlap=Math.max(0,...picks.map(p=>weights[i][p.i]));
      const utility=s/peak-penalty*overlap;
      if(!best||utility>best.utility+1e-12) best={i,overlap,utility};
    });
    selected.add(best.i);
    picks.push(best);
  }
  const summary=rows.filter((_,i)=>selected.has(i)).join(' ');
  return {rows,scores,weights,picks,summary,penalty};
}
if(typeof module!=='undefined') module.exports={splitText,vectors,cosine,rank,summarize};
