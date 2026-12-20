const byId = id => document.getElementById(id);
const menu = byId('menu');
menu.onclick = () => menu.setAttribute('aria-expanded', byId('nav').classList.toggle('open'));
byId('nav').onclick = () => { menu.setAttribute('aria-expanded', false); byId('nav').classList.remove('open'); };
function showSetup() {
  if (location.hash === '#start') byId('start').open = true;
}
window.addEventListener('hashchange', showSetup);
showSetup();

function selector(id, labels, select) {
  const group = byId(id);
  const buttons = labels.map((label, i) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => activate(i);
    group.append(button);
    return button;
  });
  function activate(i) {
    buttons.forEach((b,j) => b.setAttribute('aria-pressed', i === j));
    select(i);
  }
  activate(0);
  return activate;
}

const episodes = [
  ['Generate','Generator','Revenue rose from $80M to $100M. What was the growth rate?', 'The agent divides the $20M increase by the latest revenue, $100M. Its answer of 20% fails the check.'],
  ['Reflect','Reflector','Why did the answer fail?', 'Growth measures the change relative to the starting value. Dividing $20M by $80M gives the expected 25%.'],
  ['Curate','Curator','Keep the lesson for future tasks.', 'The curator adds one rule about the denominator. Existing rules stay in the playbook.'],
  ['Reuse','Generator','Sales rose from $50M to $65M. How much did they grow?', 'The agent applies rule 03 to the new figures. Dividing $15M by the starting $50M gives 30%.'],
  ['Refine','Curator','What if the starting value is zero?', 'The curator updates rule 03 with an exception. This keeps related advice together and avoids a duplicate entry.']
];
let step = 0;
const chooseStep = selector('steps', episodes.map(([label], i) => '0'+(i+1)+'  '+label), i => {
  step = i;
  const [,role,question,answer] = episodes[i];
  byId('role').textContent = role;
  byId('question').textContent = question;
  byId('answer').textContent = answer;
  byId('version').textContent = i < 2 ? 'v1' : i < 4 ? 'v2' : 'v3';
  const rules = ['Normalize monetary units.', 'Check that reporting periods match.'];
  if (i >= 2) rules.push('Divide the change by the starting value.' + (i === 4 ? ' If zero, report growth as undefined.' : ''));
  byId('rules').innerHTML = rules.map((rule,j) => '<div><code>0'+(j+1)+'</code>'+rule+'</div>').join('');
  byId('prev').disabled = !i;
  byId('next').textContent = i === 4 ? 'Replay ↻' : 'Next step →';
});
byId('prev').onclick = () => chooseStep(step-1);
byId('next').onclick = () => chooseStep((step+1)%episodes.length);
byId('reset').onclick = () => chooseStep(0);

const scores = [
  ['AppWorld',42.4,46.4,59.4,'Mean of task and scenario goal completion on normal and challenge tests.'],
  ['FiNER',70.7,73.5,78.3,'Accuracy on financial named entity recognition.'],
  ['Formula',67.5,71.5,85.5,'Accuracy on financial formula reasoning.']
];
selector('tabs', scores.map(row => row[0]), i => {
  const [,base,gepa,ace,note] = scores[i];
  const names = i ? ['Base model','GEPA','ACE'] : ['ReAct','ReAct + GEPA','ReAct + ACE'];
  byId('chart').innerHTML = [base,gepa,ace].map((v,j) =>
    '<div>'+names[j]+'<div><div style="width:'+v+'%"></div></div><b>'+v+'%</b></div>').join('')+
    '<p>'+note+' ACE gains '+(ace-base).toFixed(1)+' percentage points over '+names[0]+'.</p>';
});

const papers = [
  ['ICLR 2026','Agentic Context Engineering: Evolving Contexts for Self-Improving Language Models','The original ACE paper introduces incremental updates to a structured playbook.','https://arxiv.org/abs/2510.04618'],
  ['ICLR 2026 · MemAgents Workshop','Learning What to Learn: Curriculum Curation for Test-Time Agent Learning','On AppWorld, ACE matched full-dataset performance with about 30% of the training tasks when researchers carefully selected the examples.','https://openreview.net/forum?id=zCz7yXeaYF'],
  ['COLM 2026','Combee: Scaling Prompt Learning for Self-Improving Language Model Agents','How can agents learn prompts from many execution traces in parallel?','https://arxiv.org/abs/2604.04247'],
  ['COLM 2026','Meta-Harness: End-to-End Optimization of Model Harnesses','Extends the search to the code that stores, retrieves and presents context.','https://arxiv.org/abs/2603.28052'],
  ['arXiv 2026','Stateless Language Agents: Scaling Long-Horizon Automated Research','ACE carries lessons across tasks. SLA explores how agents can preserve progress within a single long-running research task.','https://arxiv.org/abs/2610.07625']
];
const resources = [
  ['Article','Harness Engineering for Self-Improvement','Lilian Weng explains how ACE preserves knowledge through incremental playbook updates and how Meta-Harness optimizes the code that manages context.','https://lilianweng.github.io/posts/2026-07-04-harness/'],
  ['Article','Your Agents Just Got a Memory Upgrade','SambaNova','https://sambanova.ai/blog/ace-open-sourced-on-github'],
  ['Video','Agentic Context Engineering: Self-Improving AI Playbooks','YouTube','https://www.youtube.com/watch?v=9auqBNC3AMU'],
  ['Video','ACE Explained: Building Self-Correcting Agents in Python','AI in Action','https://www.youtube.com/watch?v=lZwV_kgzEjg'],
  ['Tutorial','Hands-on examples from the ACE repository','GitHub','https://github.com/ace-agent/ace/tree/main/tutorials']
];
function rows(items) {
  return items.map(([tag,title,desc,url]) =>
    '<a class="row" href="'+url+'"><small>'+tag+'</small><div><strong>'+title+'</strong>'+desc+'</div><span>↗</span></a>').join('');
}
byId('papers').innerHTML = rows([papers[0]]) +
  '<h3>Building on ACE</h3>' + rows(papers.slice(1,3)) +
  '<h3>Related research</h3>' + rows(papers.slice(3));
const types = ['All','Article','Video','Tutorial'];
selector('filters',['All','Articles','Videos','Tutorials'], i => {
  byId('media').innerHTML = rows(resources.filter(item => !i || item[0] === types[i]));
});
const authors = 'Qizheng Zhang, Changran Hu, Shubhangi Upasani, Boyuan Ma, Fenglu Hong, Vamsidhar Kamanuru, Jay Rainton, Chen Wu, Mengmeng Ji, Hanchen Li, Urmish Thakker, James Zou, Kunle Olukotun';
byId('authors').textContent = authors;
byId('bib').textContent = `@inproceedings{zhang2026ace,
  title = {${papers[0][1]}},
  author = {${authors.replaceAll(', ',' and ')}},
  booktitle = {International Conference on Learning Representations},
  year = {2026},
  url = {https://arxiv.org/abs/2510.04618}
}`;
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(byId('bib').textContent);
    byId('copy').textContent = 'Copied ✓';
  } catch {
    window.getSelection().selectAllChildren(byId('bib'));
    byId('copy').textContent = 'Selected · press Ctrl/Cmd + C';
  }
};
