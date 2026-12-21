// Paper v1, Table 6. Rows are measured checkpoints, columns are worker counts.
const widths = [1,3,7,15];
const times = [
  [[27.5,11.8,5.1,4.3],[98.1,39,18.3,14.8]],
  [[18,7.4,4.5,2.8],[62.1,22.6,14.4,8.5]]
];
const performanceRows = [
  [[1151,1149,1488,1325],[1109,1112,1113,1107]],
  [[12.1,15.4,13.8,25.5],[14.8,45.2,18.1,38.1]],
  [[21.8,20.4,19.7,21.9],[25.7,28.8,29,24.8]],
  [[21.6,18.8,28.2,23.6],[27.1,31.3,34.5,31.9]],
  [[93.4,80.2,78,46.2],[97.3,96.2,96.2,89.6]]
];
const get = id => document.getElementById(id);
function renderScale(){
  const task=get('bench').selectedIndex, h=get('horizon').selectedIndex, i=+get('workers').value;
  const elapsed=times[task?1:0][h], values=performanceRows[task][h];
  const best=(task?Math.max:Math.min)(...values);
  const team=j=>widths[j]+(j?' workers':' worker');
  const score=j=>values[j].toFixed(task?1:0);
  const unit=task?'points':'cycles';
  const speed=(elapsed[0]/elapsed[i]).toFixed(1);
  get('workers').setAttribute('aria-valuetext',team(i));
  get('horizon').options[0].textContent=task?'25% · 175M tokens':'25% · 250M tokens';
  get('horizon').options[1].textContent=task?'100% · 700M tokens':'100% · 1B tokens';

  // Keep each axis linear. Reverse the kernel axis so up always means better.
  const min=Math.min(...values), max=Math.max(...values);
  const step=Math.ceil((max-Math.floor(min))/4);
  const limit=Math.ceil(elapsed[0]/5)*5;
  const tick=(x,y,label,axis)=>'<span class="'+axis+'" style="left:'+x+'%;top:'+y+'%">'+label+'</span>';
  let ticks='';
  for(let k=0;k<=4;k++){
    const y=task?Math.floor(min)+(4-k)*step:min+k*step;
    ticks+=tick(0,k*25,y,'vertical');
  }
  for(let k=0;k<=5;k++)ticks+=tick(k*20,100,k*limit/5,'horizontal');
  let guides;
  const points=widths.map((w,j)=>{
    const x=100*elapsed[j]/limit;
    const y=25*(task?4-(values[j]-Math.floor(min))/step:(values[j]-min)/step);
    if(j===i)guides='<i class="guides" style="width:'+x+'%;top:'+y+'%"></i>';
    const label=team(j)+', '+elapsed[j].toFixed(1)+' hours, '+score(j)+' '+unit;
    return '<button data-width="'+j+'" aria-label="'+label+'" aria-pressed="'+(j===i)+'" style="left:'+x+'%;top:'+y+'%">'+w+'</button>';
  });
  get('trade').innerHTML='<div class="axis-title">'+(task?'Score × 100 ↑':'Kernel cycles ↓')+'</div>'+
    '<div class="axes">'+ticks+guides+points.join('')+'</div><div class="x-title">'+
    (task?'Mean elapsed time (hours)':'Elapsed time (hours)')+'</div>';
  get('summary').innerHTML='<span class="eyebrow">'+team(i)+'</span><strong>'+speed+'×</strong> speedup vs. one worker';
  get('plot').innerHTML='<div class="measure"><span>Workers</span><span>'+(task?'Mean h ↓':'Hours ↓')+'</span><span>'+(task?'Score ↑':'Cycles ↓')+'</span></div>'+
    widths.map((w,j)=>'<button class="measure" aria-pressed="'+(j===i)+'" data-width="'+j+'"><span>'+w+'</span><span>'+elapsed[j].toFixed(1)+'</span><span>'+score(j)+'</span></button>').join('');
  const delta=values[i]-values[0];
  const difference=Math.abs(delta).toFixed(task?1:0);
  const change=delta?difference+' '+(delta>0?'more ':'fewer ')+(Math.abs(delta)===1?unit.slice(0,-1):unit)+' than one worker':'the same result as one worker';
  get('insight').innerHTML=(i?'<b>'+speed+'× faster.</b> '+team(i)+' save '+(elapsed[0]-elapsed[i]).toFixed(1)+' hours'+(task?' on average':'')+' and finish with '+change+'. ':'<b>Single-worker baseline.</b> ')+
    'Best quality at this budget comes from '+team(values.indexOf(best))+'.'+
    (task?' Time is averaged across all four FrontierSWE tasks.':'');
}
for(const id of ['bench','workers','horizon'])get(id).addEventListener('input',renderScale);
for(const id of ['plot','trade']){
  const container=get(id);
  container.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    get('workers').value=button.dataset.width;
    renderScale();
    container.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
}
renderScale();

function initHorizon(tasks){
  const slider=get('stopAt');
  function update(){
    const k=Number(slider.value)+1;
    const budget=k===1?'175M tokens · 25%':'700M tokens · 100%';
    get('budget').textContent=budget;
    slider.setAttribute('aria-valuetext',budget);
    const cards=tasks.filter(t=>t.name.startsWith('FrontierSWE:')).map(t=>{
      const sla=t.rows.find(r=>r[0]==='SLA')[k];
      const baseline=t.rows.filter(r=>r[0]!=='SLA').sort((a,b)=>b[k]-a[k])[0];
      const delta=sla-baseline[k];
      return '<div class="'+(delta>0?'ahead':'behind')+'">'+t.chip+'<b>'+(delta>0?'+':'')+delta.toFixed(2)+'</b>vs. '+baseline[0]+'</div>';
    });
    get('ranks').innerHTML=cards.join('');
  }
  slider.addEventListener('input',update);
  update();
}
