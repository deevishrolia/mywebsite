import {branches,reconciliation,budgets,customers,controls,reconcile,budgetRow,classifyCustomer,controlStatus} from './models.mjs';
const $=s=>document.querySelector(s);
const money=n=>n===null?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sum=(a,key)=>a.reduce((n,r)=>n+(Number.isFinite(r[key])?r[key]:0),0);
const menu=$('.menu-toggle');
menu?.addEventListener('click',()=>{const expanded=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(expanded));$('#main-nav').classList.toggle('open',expanded);});
document.querySelectorAll('#main-nav a').forEach(a=>a.addEventListener('click',()=>{menu?.setAttribute('aria-expanded','false');$('#main-nav').classList.remove('open');}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');$('#main-nav').classList.remove('open');menu.focus();}});
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});
 document.querySelectorAll('.project-card').forEach(c=>c.hidden=btn.dataset.filter!=='all'&&c.dataset.category!==btn.dataset.filter);
}));
$('.copy-email')?.addEventListener('click',async()=>{const status=$('.copy-status');try{await navigator.clipboard.writeText('deevishrolia@gmail.com');status.textContent='Email address copied.';}catch{status.textContent='Copy this address: deevishrolia@gmail.com';}});

const page=document.body.dataset.page;
const sources={'reconciliation':reconciliation,'budget-reporting':budgets,'kyc-consolidation':customers,'internal-controls':controls};
const statusClass=s=>['Matched','Closed','No duplicate found'].includes(s)?'good':['Identity conflict','Retest failed','Evidence required'].includes(s)?'bad':'warn';
const statusCell=s=>`<span class="status ${statusClass(s)}">${esc(s)}</span>`;
const metric=(label,value,note='')=>`<div class="metric"><span>${esc(label)}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></div>`;
function render(){
 const branch=$('#branch-filter').value, category=$('#category-filter')?.value, status=$('#status-filter')?.value;
 let rows=sources[page].map(r=>page==='reconciliation'?reconcile(r):page==='budget-reporting'?budgetRow(r):page==='kyc-consolidation'?classifyCustomer(r):controlStatus(r));
 rows=rows.filter(r=>(branch==='all'||r.branch===branch)&&(!category||category==='all'||r.category===category)&&(!status||status==='all'||r.status===status)&&(!$('#exceptions-only')?.checked||r.status!=='Matched'));
 let headers,html,metrics;
 if(page==='reconciliation'){
  const missing=rows.filter(r=>r.posted===null),exceptions=rows.filter(r=>r.status!=='Matched');
  metrics=metric('Expected fees',money(sum(rows,'expected')),'All records in this view')+metric('Known posted fees',money(sum(rows,'posted')),'Missing postings excluded')+metric('Exceptions',exceptions.length,'Records requiring investigation')+metric('Missing postings',missing.length,`${money(sum(missing,'expected'))} of expected fees`);
  headers=['Transaction','Branch','Expected ($)','Posted ($)','Difference ($)','Review result'];
  html=rows.map(r=>`<tr><td class="id">${r.id}</td><td>${r.branch}</td><td class="num">${money(r.expected)}</td><td class="num">${money(r.posted)}</td><td class="num">${money(r.variance)}</td><td>${statusCell(r.status)}</td></tr>`).join('');
 }else if(page==='budget-reporting'){
  const b=sum(rows,'budget'),a=sum(rows,'actual'),v=a-b;
  metrics=metric('Budget',money(b),'Illustrative Q1 2026')+metric('Actual cost',money(a),'Illustrative Q1 2026')+metric('Cost variance',money(v),v>0?'Over budget':v<0?'Under budget':'On budget')+metric('Variance / budget',b===0?'n.a.':(v/b*100).toFixed(1)+'%','Weighted by budget');
  headers=['Branch','Expense category','Budget ($)','Actual ($)','Variance ($)','Variance (%)'];
  html=rows.map(r=>`<tr><td>${r.branch}</td><td>${r.category}</td><td class="num">${money(r.budget)}</td><td class="num">${money(r.actual)}</td><td class="num">${money(r.variance)}</td><td class="num">${r.percent===null?'n.a.':(r.percent*100).toFixed(1)+'%'}</td></tr>`).join('');
  const groups=branches.map(name=>({name,budget:sum(rows.filter(r=>r.branch===name),'budget'),actual:sum(rows.filter(r=>r.branch===name),'actual')})).filter(r=>branch==='all'||r.name===branch);
  const max=Math.max(...groups.flatMap(r=>[r.actual,r.budget]),1);
  $('#demo-chart').innerHTML=`<div class="chart-panel"><figure><figcaption>Budget and actual costs by branch (USD)</figcaption>${groups.map(r=>`<div class="chart-row"><span>${r.name}</span><div class="bar-pair" aria-hidden="true"><div class="bar" style="width:${r.budget/max*100}%"></div><div class="bar actual" style="width:${r.actual/max*100}%"></div></div><div class="bar-amounts">Budget ${money(r.budget)}<br>Actual ${money(r.actual)}</div></div>`).join('')}<div class="chart-key"><span><i></i>Budget</span><span><i></i>Actual</span></div></figure></div>`;
 }else if(page==='kyc-consolidation'){
  metrics=metric('Records in view',rows.length,'Fictional customer IDs')+metric('Duplicate candidates',rows.filter(r=>r.status==='Duplicate candidate').length,'All records in matching pairs')+metric('Identity conflicts',rows.filter(r=>r.status==='Identity conflict').length,'Conflicting identity details')+metric('Incomplete identities',rows.filter(r=>r.status==='Incomplete identity').length,'Required matching fields missing');
  headers=['Customer ID','Branch','Document number','Name','Date of birth','Review result'];
  html=rows.map(r=>`<tr><td class="id">${r.id}</td><td>${r.branch}</td><td class="id">${esc(r.document.trim())||'Missing'}</td><td>${esc(r.name.trim())}</td><td>${r.dob||'Missing'}</td><td>${statusCell(r.status)}</td></tr>`).join('');
 }else{
  metrics=metric('Findings in view',rows.length,'Simulated control exceptions')+metric('Closed after retest',rows.filter(r=>r.status==='Closed').length,'Evidence + action + passed retest')+metric('Awaiting retest',rows.filter(r=>r.status==='Awaiting retest').length,'Action complete, retest pending')+metric('Overdue & open',rows.filter(r=>r.overdue).length,'As of Sep 30, 2026');
  headers=['Test ID','Branch','Control','Severity','Due date','Review status','Details'];
  html=rows.map(r=>`<tr><td class="id">${r.id}</td><td>${r.branch}</td><td>${r.control}</td><td>${r.risk}</td><td>${r.due}</td><td>${statusCell(r.status)}</td><td><button class="inspect-finding" data-finding="${r.id}" aria-label="Inspect ${r.id}">Inspect ↗</button></td></tr>`).join('');
  $('#finding-detail').innerHTML='';
 }
 $('#demo-metrics').innerHTML=metrics;
 $('#demo-table thead').innerHTML='<tr>'+headers.map(t=>`<th scope="col"${t.includes('($)')||t.includes('(%)')?' class="num"':''}>${t}</th>`).join('')+'</tr>';
 $('#demo-table tbody').innerHTML=html||`<tr><td colspan="${headers.length}" class="empty-state">No records match these filters. Try another selection.</td></tr>`;
 $('#result-count').textContent=`Showing ${rows.length} of ${sources[page].length} sample records. ${page==='kyc-consolidation'?'Matching uses the full sample, including records in other branches.':''}`;
 document.querySelectorAll('[data-finding]').forEach(button=>button.addEventListener('click',()=>{
  const r=controlStatus(controls.find(r=>r.id===button.dataset.finding));
  $('#finding-detail').innerHTML=`<section class="finding-panel" tabindex="-1" aria-label="Finding ${r.id}"><span class="eyebrow">SIMULATED WORKPAPER / ${r.id}</span><h3>${esc(r.control)} · ${esc(r.branch)}</h3><dl><dt>Observed finding</dt><dd>${esc(r.finding)}</dd><dt>Recommended action</dt><dd>${esc(r.recommendation)}</dd><dt>Action owner</dt><dd>${esc(r.owner)}</dd><dt>Evidence available</dt><dd>${r.evidence}</dd><dt>Action / retest</dt><dd>${r.action} / ${r.retest}</dd><dt>Calculated status</dt><dd>${statusCell(r.status)}</dd></dl></section>`;
  $('.finding-panel').focus({preventScroll:true});$('.finding-panel').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 }));
}
if(sources[page]){
 document.querySelectorAll('.demo-controls select,.demo-controls input').forEach(el=>el.addEventListener('change',render));
 $('.reset-filters').addEventListener('click',()=>{document.querySelectorAll('.demo-controls select').forEach(s=>s.value='all');if($('#exceptions-only'))$('#exceptions-only').checked=false;render();});
 render();
}
