
(function(){
const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
function s(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs||{})e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
const tip=$('tip');
function hover(el,html){
  const show=ev=>{tip.innerHTML=html;tip.classList.add('on');move(ev);};
  const move=ev=>{let x=ev.clientX,y=ev.clientY;if(x==null){const r=el.getBoundingClientRect();x=r.left+r.width/2;y=r.top;}
    const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(window.innerWidth-w-8,x+12))+'px';tip.style.top=Math.max(8,y-h-10)+'px';};
  el.addEventListener('mouseenter',show);el.addEventListener('mousemove',move);el.addEventListener('mouseleave',()=>tip.classList.remove('on'));
}
const minus=v=>String(v).replace('-','−');

/* ---------- nav ---------- */
function toggleMenu(open){
  $('menu').setAttribute('aria-expanded',String(open));
  $('sections').classList.toggle('open',open);
}
$('menu').addEventListener('click',()=>toggleMenu($('menu').getAttribute('aria-expanded')!=='true'));
document.querySelectorAll('.top a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
$('sections').addEventListener('keydown',e=>{
  if(e.key==='Escape'){toggleMenu(false);$('menu').focus();}
});

function drawSchem(n){
  const A=$('schemA'),B=$('schemB');A.textContent='';B.textContent='';
  const x0=14,bw=24,gap=10,base=150,cap=104,work=20;
  // A: growing conversation
  A.appendChild(s('line',{x1:8,x2:432,y1:base-cap-work,y2:base-cap-work,stroke:'var(--axis)','stroke-dasharray':'4 4'}));
  A.appendChild(s('text',{x:10,y:base-cap-work-6,fill:'var(--ink2)','font-size':11},'context window'));
  for(let i=1;i<=n;i++){
    const hist=Math.min(cap,(i-1)*17),x=x0+(i-1)*(bw+gap);
    if(hist>0)A.appendChild(s('rect',{x,y:base-work-hist-2,width:bw,height:hist,rx:3,class:'c-alt'}));
    A.appendChild(s('rect',{x,y:base-work,width:bw,height:work,rx:3,class:'c-mute'}));
  }
  A.appendChild(s('text',{x:x0,y:178,fill:'var(--ink2)','font-size':11.5},'calls 1 to '+n+': each call re-reads the session so far'));
  if(n>=8)A.appendChild(s('text',{x:x0,y:194,fill:'var(--ink2)','font-size':11.5},'at the limit, older detail is compacted away'));
  // B: constant context, growing store
  for(let i=1;i<=n;i++){
    const x=x0+(i-1)*(bw+gap);
    B.appendChild(s('rect',{x,y:base-work-30-2-28,width:bw,height:30,rx:3,class:'c-sla'}));
    B.appendChild(s('rect',{x,y:base-work-28,width:bw,height:work,rx:3,class:'c-mute'}));
    B.appendChild(s('rect',{x:x+5,y:base-6,width:14,height:14,rx:2,class:'c-sla',opacity:.85}));
  }
  B.appendChild(s('text',{x:x0,y:60,fill:'var(--ink2)','font-size':11.5},'context per call stays the same size'));
  B.appendChild(s('text',{x:x0,y:178,fill:'var(--ink2)','font-size':11.5},n+(n===1?' record':' records')+' in harness state: candidates and measured outcomes'));
}
const inv=$('inv');inv.addEventListener('input',()=>{$('invOut').textContent=inv.value;drawSchem(+inv.value);});drawSchem(+inv.value);

/* ---------- loop stepper ---------- */
const STEPS=[
 {t:'The harness rebuilds the Advisor\'s context',
  p:'A new epoch starts. The harness reads the research state and writes a focused context for the Advisor. The full chronological record stays on disk.',
  nodes:['advisor','state','gbest','record','local'],edges:['a1'],chips:false,
  h:'In this context',inn:['Task specification and public task files','Current best code and its score','Search progress: frontier age, wins and errors over the last 1, 3 and 6 epochs','Correctness and test-suite progress per Worker','Ledger: Worker roster, recent attempts with evidence status, totals per search direction'],
  out:['The Advisor\'s own earlier reasoning','Worker conversations and reports','The full chronological record'],
  tr:'Epoch 29. The ledger shows that Worker 1 improved UTF-8 and XML name handling in trial 318. Score: 18.99.'},
 {t:'The Advisor assigns concrete experiments',
  p:'The Advisor turns the evidence into one assignment per Worker. It can spread Workers across directions or focus them on one bottleneck. Then its session ends.',
  nodes:['advisor','w1','w2','w3'],edges:['a2'],chips:true,
  h:'What the Advisor writes',inn:['One assignment per Worker: a search direction and a concrete experiment','A choice to diversify or to concentrate'],
  out:['No memory of this plan is kept by the Advisor. Next epoch it decides again from current evidence.'],
  tr:'Assignment to Worker 2: “Use one incremental lane only on the currently winning UTF-8/name path”. The other Workers get different parts of the parser.'},
 {t:'The harness rebuilds each Worker\'s context',
  p:'Before every trial, each Worker gets a fresh context. A Worker that was redirected restarts from the global best. Isolation is enforced with Linux Landlock, and saved sessions are cleared between trials.',
  nodes:['w1','w2','w3','state','local','gbest'],edges:['a5'],chips:true,
  h:'In this context',inn:['Task specification','Its assignment','Its retained local candidate','Lane state: local best, current score, global best score, trial 1 of 3','Previous trial: status, measured score, correctness diagnostics'],
  out:['Other Workers\' workspaces and candidates','The full research history','Any earlier conversation, its own included'],
  tr:'Worker 2 starts from Worker 1\'s improved code. Saved code versions confirm it.'},
 {t:'Workers run trials. The evaluator scores each candidate',
  p:'Each Worker makes one coherent attempt and may change only the editable files. The evaluator runs outside the Worker sandboxes, so Workers cannot change how they are scored.',
  nodes:['w1','w2','w3','eval'],edges:['a3'],chips:true,
  h:'What moves',inn:['Candidate: the Worker\'s edited files','Evaluator output: correctness and one score'],
  out:['Evaluator code and hidden tests are never visible to Workers'],
  tr:'Trial 331. Worker 2 adds checks for valid XML names, including names with namespace prefixes.'},
 {t:'The harness records the outcome and updates state',
  p:'Every trial gets a status. Measured non-improvements count as evidence against a direction. Failed executions do not.',
  nodes:['eval','state','gbest','local','record'],edges:['a4'],chips:true,
  h:'Evidence status',inn:['keep: a new global best','local: an improvement to this Worker\'s own candidate, kept even if it trails the global best','discard: a measured non-improvement. The Worker\'s retained candidate is restored','error: inconclusive (timeout, runtime or correctness failure)'],
  out:[],
  tr:'Score rises from 18.99 to 19.64. Passing namespace tests go from 20 to 22 of 31.'},
 {t:'Repeat: three trials per Worker, then a new epoch',
  p:'By default each of 3 Workers runs 3 local trials per epoch, each in a new session. Then the harness rebuilds the Advisor\'s context from the updated state. The run stops when the token budget is used up.',
  nodes:['w1','w2','w3','eval','state'],edges:['a5','a3','a4'],chips:true,
  h:'What carries over',inn:['Only what the harness recorded carries over to the next call','The full state is checkpointed, so a run can resume or branch into ablations'],
  out:[],
  tr:'This run resumed from a checkpoint taken at 20% of the libexpat budget. The ablation variants started from the same state.'}
];
let cur=0,timer=null;
const phases=['Context','Assign','Prepare','Evaluate','Record','Repeat'];
const destinations={advisor:1,w1:2,w2:2,w3:2,eval:3,state:4,gbest:0,local:2,record:4};
document.querySelectorAll('.loop [data-n]').forEach(node=>{
  const index=destinations[node.dataset.n];
  if(node.tagName==='g'){
    node.setAttribute('role','button');
    node.setAttribute('tabindex','0');
    node.setAttribute('aria-label',node.querySelector('text').textContent+' · '+phases[index]);
    node.addEventListener('keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();stop();go(index);}
    });
  }
  node.addEventListener('click',e=>{e.stopPropagation();stop();go(index);});
});
const dots=$('dots');
STEPS.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+'  '+phases[i];b.setAttribute('aria-label','Step '+(i+1)+' '+phases[i]);b.addEventListener('click',()=>{stop();go(i);});dots.appendChild(b);});
function li(items){return items.map(x=>'<li>'+x+'</li>').join('');}
function go(i){
  cur=(i+STEPS.length)%STEPS.length;const st=STEPS[cur];
  document.querySelectorAll('.loop [data-n]').forEach(g=>g.classList.toggle('on',st.nodes.includes(g.dataset.n)));
  document.querySelectorAll('#dia [data-e]').forEach(g=>g.classList.toggle('on',st.edges.includes(g.dataset.e)));
  document.querySelectorAll('#dia .chip').forEach(g=>g.classList.toggle('show',st.chips));
  [...dots.children].forEach((b,j)=>b.setAttribute('aria-current',j===cur?'true':'false'));
  $('step').innerHTML='<div><p class="eyebrow">Step '+(cur+1)+' of '+STEPS.length+'</p><h3>'+st.t+'</h3><p>'+st.p+'</p>'+
    '<div class="trace"><b>From a real run · libexpat, full SLA</b>'+st.tr+'</div></div>'+
    '<details class="lists"><summary>'+st.h+'</summary><div class="in"><ul>'+li(st.inn)+'</ul></div>'+
    (st.out.length?'<div class="out"><h4>Left out</h4><ul>'+li(st.out)+'</ul></div>':'')+'</details>';
}
function stop(){if(timer){clearInterval(timer);timer=null;$('play').textContent='Play';}}
$('prev').addEventListener('click',()=>{stop();go(cur-1);});
$('next').addEventListener('click',()=>{stop();go(cur+1);});
$('play').addEventListener('click',()=>{if(timer){stop();return;}$('play').textContent='Pause';if(cur===STEPS.length-1)go(0);timer=setInterval(()=>{go(cur+1);if(cur===STEPS.length-1)stop();},6500);});
$('loop').addEventListener('keydown',ev=>{if(ev.key==='ArrowRight'){stop();go(cur+1);}if(ev.key==='ArrowLeft'){stop();go(cur-1);}});
go(0);


/* ---------- where it runs ---------- */
(function(){
  const EV={kernel:'<b>On the host.</b> A sealed evaluator in a chroot. No Modal.',fswe:'<b>On Modal.</b> A deployed function runs the official verifier in the pinned task image.'};
  document.querySelectorAll('#infraChips button').forEach(b=>b.addEventListener('click',()=>{
    const k=b.dataset.task;$('e2e').dataset.task=k;$('cmp').dataset.task=k;$('whereEval').innerHTML=EV[k];
    document.querySelectorAll('#infraChips button').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));
  }));
})();

/* ---------- chart: rankings reverse ---------- */
(function(){
  const svg=$('rev');const rows=[['libexpat → x86-64 asm',-0.85,6.75],['Git → Zig',-3.90,0.86],['Dart → Haskell',-11.27,6.68],['Lua native compiler',-2.75,5.49]];
  const x0=176,x1=696,lo=-14,hi=9,X=v=>x0+(v-lo)/(hi-lo)*(x1-x0),top=40,rh=42,bot=top+rows.length*rh;
  [-10,-5,0,5].forEach(t=>{svg.appendChild(s('line',{x1:X(t),x2:X(t),y1:top-10,y2:bot,class:t===0?'zero':'grid'}));
    svg.appendChild(s('text',{x:X(t),y:bot+18,'text-anchor':'middle',class:'tick'},(t>0?'+':'')+minus(t)));});
  svg.appendChild(s('text',{x:X(0)-8,y:18,'text-anchor':'end',class:'hd'},'← SLA behind'));
  svg.appendChild(s('text',{x:X(0)+8,y:18,class:'hd'},'SLA ahead →'));
  svg.appendChild(s('text',{x:(x0+x1)/2,y:bot+38,'text-anchor':'middle',class:'lab2'},'SLA − strongest baseline (points, official score × 100)'));
  rows.forEach((r,i)=>{const y=top+i*rh+rh/2-4;
    svg.appendChild(s('text',{x:x0-14,y:y+4,'text-anchor':'end',class:'lab'},r[0]));
    svg.appendChild(s('line',{x1:X(r[1])+6,x2:X(r[2])-8,y1:y,y2:y,class:'ln-sla'}));
    svg.appendChild(s('circle',{cx:X(r[1]),cy:y,r:5.5,class:'o-sla'}));
    svg.appendChild(s('circle',{cx:X(r[2]),cy:y,r:7,class:'d-sla'}));
    svg.appendChild(s('text',{x:X(r[1])-11,y:y+4,'text-anchor':'end',class:'num'},minus(r[1].toFixed(2))));
    svg.appendChild(s('text',{x:X(r[2])+12,y:y+4,class:'numb'},'+'+r[2].toFixed(2)));
    const h=s('rect',{x:x0,y:y-rh/2+4,width:x1-x0,height:rh-8,class:'hit'});svg.appendChild(h);
    hover(h,'<b>'+r[0]+'</b><br>At 175M: '+minus(r[1].toFixed(2))+' points<br>At 700M: +'+r[2].toFixed(2)+' points');
  });
})();

/* ---------- chart: tokens to match ---------- */
(function(){
  const svg=$('match');
  const rows=[['Kernel · Codex','SwarmResearch',67.9,986.3,1000,'−93.1%'],['Kernel · Claude Code','CORAL',138.5,888.3,1000,'−84.4%'],
   ['libexpat → x86-64 asm','SwarmResearch',354.1,559.9,700,'−36.8%'],['Git → Zig','SwarmResearch',630.2,697.3,700,'−9.6%'],
   ['Dart → Haskell','SwarmResearch',263.6,684.1,700,'−61.5%'],['Lua native compiler','CORAL',354.6,682.3,700,'−48.0%'],
   ['SOL-ExecBench #1','EvoX',152.7,46.1,500,'+231.2%'],['SOL-ExecBench #58','EvoX',14.5,354.1,500,'−95.9%'],['SOL-ExecBench #210','EvoX',208.3,283.0,500,'−26.4%'],
   ['FrontierCS Structured-LWE','SwarmResearch',169.6,197.0,200,'−13.9%']];
  const x0=214,x1=520,X=p=>x0+p*(x1-x0),top=34,rh=38,bot=top+rows.length*rh;
  [0,.25,.5,.75,1].forEach(t=>{svg.appendChild(s('line',{x1:X(t),x2:X(t),y1:top-6,y2:bot,class:'grid'}));
    svg.appendChild(s('text',{x:X(t),y:bot+18,'text-anchor':'middle',class:'tick'},Math.round(t*100)+'%'));});
  svg.appendChild(s('text',{x:(x0+x1)/2,y:bot+38,'text-anchor':'middle',class:'lab2'},'share of the task\'s token budget'));
  [['SLA',596],['Baseline',676],['Change',752]].forEach(h=>svg.appendChild(s('text',{x:h[1],y:18,'text-anchor':'end',class:'hd'},h[0])));
  rows.forEach((r,i)=>{const y=top+i*rh+rh/2,a=X(r[2]/r[4]),b=X(r[3]/r[4]);
    svg.appendChild(s('text',{x:x0-14,y:y-1,'text-anchor':'end',class:'lab'},r[0]));
    svg.appendChild(s('text',{x:x0-14,y:y+13,'text-anchor':'end',class:'lab2'},'vs '+r[1]+' · '+(r[4]>=1000?'1B':r[4]+'M')+' budget'));
    svg.appendChild(s('line',{x1:Math.min(a,b),x2:Math.max(a,b),y1:y,y2:y,class:'ln-mute',opacity:.55}));
    svg.appendChild(s('circle',{cx:b,cy:y,r:6.5,class:'d-mute'}));
    svg.appendChild(s('circle',{cx:a,cy:y,r:7,class:'d-sla'}));
    svg.appendChild(s('text',{x:596,y:y+4,'text-anchor':'end',class:'numb'},r[2].toFixed(1)+'M'));
    svg.appendChild(s('text',{x:676,y:y+4,'text-anchor':'end',class:'num'},r[3].toFixed(1)+'M'));
    svg.appendChild(s('text',{x:752,y:y+4,'text-anchor':'end',class:'num'},r[5]));
    const h=s('rect',{x:x0-6,y:y-rh/2+2,width:x1-x0+12,height:rh-4,class:'hit'});svg.appendChild(h);
    hover(h,'<b>'+r[0]+'</b><br>SLA: '+r[2].toFixed(1)+'M tokens ('+(r[2]/r[4]*100).toFixed(1)+'% of budget)<br>'+r[1]+': '+r[3].toFixed(1)+'M tokens ('+(r[3]/r[4]*100).toFixed(1)+'% of budget)');
  });
})();

/* ---------- chart: task explorer ---------- */
const TASKS=[
 {id:'kc',chip:'Kernel · Codex',name:'Anthropic VLIW SIMD kernel, Codex',unit:'cycles',dir:'min',b:[250,1000],dp:1,note:'Mean ± standard deviation over three runs. Even the worst SLA run (1122 cycles) beats the best baseline run (1191).',
  rows:[['EvoX',1478.3,1343.3,null,112.0,4.0],['CORAL',1524.0,1350.0,null,101.7,134.2],['SwarmResearch',1501.7,1275.7,986.3,185.7,133.9],['SLA',1149.3,1112.0,67.9,18.9,8.9]]},
 {id:'kcc',chip:'Kernel · Claude Code',name:'Anthropic VLIW SIMD kernel, Claude Code',unit:'cycles',dir:'min',b:[250,1000],dp:0,note:'One run per method.',
  rows:[['EvoX',1174,1153,null],['CORAL',1205,1130,888.3],['SwarmResearch',1648,1243,null],['SLA',1079,1039,138.5]]},
 {id:'ex',chip:'libexpat → asm',name:'FrontierSWE: libexpat to x86-64 Assembly',unit:'score × 100',dir:'max',b:[175,700],dp:2,note:'One run per method. SLA trails SwarmResearch at 175M and leads at 700M.',
  rows:[['EvoX',10.71,11.33,null],['CORAL',8.74,12.08,null],['SwarmResearch',19.67,24.58,559.9],['SLA',18.82,31.33,354.1]]},
 {id:'gz',chip:'Git → Zig',name:'FrontierSWE: Git to Zig',unit:'score × 100',dir:'max',b:[175,700],dp:2,note:'One run per method. SLA trails SwarmResearch at 175M and leads at 700M.',
  rows:[['EvoX',19.29,21.42,null],['CORAL',19.46,22.55,null],['SwarmResearch',24.32,27.98,697.3],['SLA',20.42,28.84,630.2]]},
 {id:'dh',chip:'Dart → Haskell',name:'FrontierSWE: Dart to Haskell',unit:'score × 100',dir:'max',b:[175,700],dp:2,note:'One run per method. SLA is third at 175M and first at 700M.',
  rows:[['EvoX',9.72,10.66,null],['CORAL',18.55,23.26,null],['SwarmResearch',26.70,38.59,684.1],['SLA',15.43,45.27,263.6]]},
 {id:'lua',chip:'Lua compiler',name:'FrontierSWE: Lua Native Compiler',unit:'score × 100',dir:'max',b:[175,700],dp:2,note:'One run per method. SLA trails CORAL at 175M and leads at 700M.',
  rows:[['EvoX',25.82,65.38,null],['CORAL',82.97,90.66,682.3],['SwarmResearch',50.55,65.38,null],['SLA',80.22,96.15,354.6]]},
 {id:'s1',chip:'SOL #1',name:'SOL-ExecBench #1: attention backward pass',unit:'SOL score',dir:'max',b:[125,500],dp:3,note:'One run per method. EvoX reaches its final score sooner, and SLA ends higher.',
  rows:[['EvoX',0.710,0.710,46.1],['CORAL',0.386,0.552,null],['SwarmResearch',0.598,0.670,null],['SLA',0.706,0.763,152.7]]},
 {id:'s58',chip:'SOL #58',name:'SOL-ExecBench #58: mixture-of-experts token sorting',unit:'SOL score',dir:'max',b:[125,500],dp:3,note:'One run per method.',
  rows:[['EvoX',0.773,0.804,354.1],['CORAL',0.694,0.714,null],['SwarmResearch',0.764,0.764,null],['SLA',0.836,0.862,14.5]]},
 {id:'s210',chip:'SOL #210',name:'SOL-ExecBench #210: fused residual add + RMS norm',unit:'SOL score',dir:'max',b:[125,500],dp:3,note:'One run per method. Little headroom here: no method gains more than 0.02 between 25% and 100% of the budget.',
  rows:[['EvoX',0.375,0.386,283.0],['CORAL',0.359,0.375,null],['SwarmResearch',0.377,0.378,null],['SLA',0.377,0.393,208.3]]},
 {id:'lwe',chip:'FrontierCS · LWE',name:'FrontierCS: Structured-LWE',unit:'task score',dir:'max',b:[50,200],dp:1,note:'One run per method. A cryptographic task: recover valid secret vectors for structured learning-with-errors instances.',
  rows:[['EvoX',34.0,55.0,null],['CORAL',23.5,38.0,null],['SwarmResearch',44.0,58.0,197.0],['SLA',48.5,59.5,169.6]]}
];
const chips=$('taskChips');
TASKS.forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t.chip;b.dataset.id=t.id;b.addEventListener('click',()=>drawTask(t.id));chips.appendChild(b);});
function niceTicks(lo,hi,n){const st0=(hi-lo)/n,mag=Math.pow(10,Math.floor(Math.log10(st0))),nm=st0/mag,st=(nm<1.5?1:nm<3?2:nm<7?5:10)*mag,out=[];
  for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)out.push(+v.toFixed(6));return {out,dp:Math.max(0,-Math.floor(Math.log10(st)+1e-9))};}
initHorizon(TASKS);
function drawTask(id){
  const t=TASKS.find(x=>x.id===id),svg=$('exp');svg.textContent='';
  [...chips.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id?'true':'false'));
  const bm=v=>v>=1000?'1B':v+'M';
  $('dirNote').textContent=t.name+' · '+t.unit+' · '+(t.dir==='min'?'← lower is better':'higher is better →');
  $('expNote').textContent=t.note+' “To match” is the cumulative tokens to first reach the strongest baseline\'s full-budget result.';
  const vals=t.rows.flatMap(r=>[r[1],r[2]]),mn=Math.min(...vals),mx=Math.max(...vals),pad=(mx-mn)*.1||1,lo=mn-pad,hi=mx+pad;
  const x0=140,x1=432,X=v=>x0+(v-lo)/(hi-lo)*(x1-x0),top=38,rh=38,bot=top+t.rows.length*rh;
  const tk=niceTicks(lo,hi,4);
  tk.out.forEach(v=>{svg.appendChild(s('line',{x1:X(v),x2:X(v),y1:top-4,y2:bot,class:'grid'}));svg.appendChild(s('text',{x:X(v),y:bot+18,'text-anchor':'middle',class:'tick'},v.toFixed(tk.dp)));});
  [['At '+bm(t.b[0]),556],['At '+bm(t.b[1]),666],['To match',752]].forEach(h=>svg.appendChild(s('text',{x:h[1],y:20,'text-anchor':'end',class:'hd'},h[0])));
  t.rows.forEach((r,i)=>{const y=top+i*rh+rh/2,me=r[0]==='SLA',k=me?'sla':'mute';
    if(me)svg.appendChild(s('rect',{x:4,y:y-rh/2+2,width:752,height:rh-4,rx:6,class:'rowbg'}));
    svg.appendChild(s('text',{x:x0-14,y:y+4,'text-anchor':'end',class:me?'numb':'lab'},r[0]));
    svg.appendChild(s('line',{x1:X(r[1]),x2:X(r[2]),y1:y,y2:y,class:'ln-'+k}));
    svg.appendChild(s('circle',{cx:X(r[1]),cy:y,r:5.5,class:'o-'+k}));
    svg.appendChild(s('circle',{cx:X(r[2]),cy:y,r:7,class:'d-'+k}));
    const f=(v,sd)=>v.toFixed(t.dp)+(sd!=null?' ±'+sd.toFixed(1):'');
    svg.appendChild(s('text',{x:556,y:y+4,'text-anchor':'end',class:'num'},f(r[1],r[4])));
    svg.appendChild(s('text',{x:666,y:y+4,'text-anchor':'end',class:me?'numb':'num'},f(r[2],r[5])));
    svg.appendChild(s('text',{x:752,y:y+4,'text-anchor':'end',class:r[3]==null?'lab2':(me?'numb':'num')},r[3]==null?'not reached':r[3].toFixed(1)+'M'));
    const h=s('rect',{x:x0-6,y:y-rh/2+2,width:x1-x0+12,height:rh-4,class:'hit'});svg.appendChild(h);
    hover(h,'<b>'+r[0]+'</b><br>At '+bm(t.b[0])+' tokens: '+f(r[1],r[4])+'<br>At '+bm(t.b[1])+' tokens: '+f(r[2],r[5])+'<br>To match: '+(r[3]==null?'not reached':r[3].toFixed(1)+'M tokens'));
  });
}
drawTask('kc');
$('showLwe').addEventListener('click',()=>{drawTask('lwe');$('exp').closest('.card').scrollIntoView({behavior:'smooth',block:'center'});});
})();
