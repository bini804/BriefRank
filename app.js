'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const percent = n => (100*n).toFixed(1)+'%';
let report;

function metrics(stats) {
  $('metrics').innerHTML = Object.entries(stats).map(([title,number]) =>
    '<div><small>'+esc(title)+'</small><strong>'+esc(number)+'</strong></div>').join('');
}
function run(action) {
  $('notice').textContent = '';
  try {
    report = action();
    $('save').disabled = false;
  } catch (error) {
    report = null;
    $('save').disabled = true;
    $('notice').textContent = error.message+' The last results remain on screen.';
  }
}
$('save').onclick = () => {
  if (!report) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  a.download = document.title+'.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),2000);
};
function pending() {
  $('notice').textContent = 'Inputs changed. Run again to refresh the results.';
  $('save').disabled = true;
}
const example=`The campus library stayed open for two extra evening hours during exams.
The library stayed open for two extra evening hours during exams.
Evening visits rose after the library changed its schedule.
Students used the extra hours for group study.
Group study rooms filled before the quiet reading area.
The campus added a late bus for students after evening study.
The late bus carried more students during exams.
The library will repeat the evening schedule next term.`;

function inspect(r,i) {
  const best=Math.max(...r.weights[i]),other=r.weights[i].indexOf(best);
  const order=r.picks.findIndex(p=>p.i===i);
  for(const el of $('list').children) el.classList.toggle('current',+el.dataset.i===i);
  $('detail').innerHTML='<b>Sentence '+(i+1)+' · '+(order<0?'Omitted':'Pick '+(order+1))+'</b><p>'+
    (best?'Closest to sentence '+(other+1)+' · '+percent(best)+' cosine similarity. '+esc(r.rows[other]):'No shared terms after filtering.')+'</p>';
}
function render(r) {
  const order=r.rows.map((_,i)=>i).sort((a,b)=>r.scores[b]-r.scores[a]);
  const kept=new Set(r.picks.map(p=>p.i));
  metrics({'Sentences':order.length,'Selected':kept.size,'Text kept':percent(r.summary.length/r.rows.join(' ').length)});
  $('summary').innerHTML=r.rows.map((s,i)=>kept.has(i)?'<b>['+(i+1)+']</b> '+esc(s):'').join(' ');
  $('list').innerHTML=order.map(i=>'<button data-i="'+i+'" class="'+(kept.has(i)?'kept':'')+'"><b>'+(i+1)+
    '</b><span>'+esc(r.rows[i])+'<span class="track"><i style="width:'+percent(r.scores[i]/r.scores[order[0]])+
    '"></i></span></span><small>'+percent(r.scores[i])+'</small></button>').join('');
  inspect(r,r.picks[0].i);
}
$('list').onclick=e=>{
  const b=e.target.closest('button');
  if(b&&report) inspect(report,+b.dataset.i);
};
$('go').onclick=()=>run(()=>{
  $('amount').textContent=$('penalty').value+'%';
  const r=summarize($('data').value,+$('count').value,+$('penalty').value/100);
  render(r);
  return r;
});
$('penalty').oninput=()=>$('go').click();
$('data').oninput=$('count').oninput=pending;
$('reset').onclick=()=>{
  $('data').value=example;
  $('count').value=3;
  $('penalty').value=85;
  $('go').click();
};
$('reset').click();
