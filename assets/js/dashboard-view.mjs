import {branches,reconciliation,budgets,customers,controls,reconcile,budgetRow,classifyCustomer,controlStatus} from './models.mjs';
export const config={
 'reconciliation':{title:'Reconciliation overview',period:'Member fees · USD · Fictional sample',groups:['Matched','Amount mismatch','Missing posting'],chart:'Exception mix',branchTitle:'Exceptions by branch',purpose:'Find unmatched fees, distinguish missing postings from amount errors, and trace each exception to a record.',steps:['Start with the overall match rate and exception count.','Click North to isolate its two exceptions.','Click Missing posting to see the $20 gap.','Open TX-004 to see the evidence needed before adjustment.']},
 'budget-reporting':{title:'Branch financial performance',period:'Q1 2026 · USD · Fictional sample',groups:['People','Premises','Technology','Operations'],chart:'Cost variance by category',branchTitle:'Budget vs actual by branch',purpose:'Explain the $25,600 budget overrun, identify the expense driver, and prioritize the management review.',steps:['Compare actual expenditure with the approved budget.','Click North to inspect its $4,900 overspend.','Click Technology to isolate the $3,000 variance.','Open the expense line to see the recommended review.']},
 'kyc-consolidation':{title:'KYC data quality',period:'16 fictional IDs · Matching across all branches',groups:['Duplicate candidate','Identity conflict','Incomplete identity','No duplicate found'],chart:'Identity review categories',branchTitle:'Records needing review by branch',purpose:'Separate exact-match candidates, conflicting identities, and missing fields before branch teams resolve customer IDs.',steps:['Review the 6 candidates, 2 conflicts, and 2 incomplete IDs.','Click North to inspect that branch’s records.','Click Duplicate candidate to find its cross-branch matches.','Open CID-001 to compare the matching identity and linked ID.']},
 'internal-controls':{title:'Controls and remediation',period:'Review: 30 Sep 2026 · Simulated audit',groups:['Evidence required','Retest failed','Awaiting retest','Open','Closed'],chart:'Remediation status',branchTitle:'Unclosed findings by branch',purpose:'Identify overdue actions and failed retests, inspect the evidence, and decide what must happen before a finding can close.',steps:['Review 7 unclosed findings and 3 overdue actions.','Click East to focus on its outstanding controls.','Click Retest failed to isolate the overdue issue.','Open CTL-08 to inspect the failed test and corrective action.']}
};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cash=n=>n==null?'Missing':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const total=(r,k)=>r.reduce((a,b)=>a+(Number.isFinite(b[k])?b[k]:0),0);
const pct=(v,n)=>n?`${(100*v/n).toFixed(1)}%`:'n.a.';
export function model(page,state={}){
 const all=page==='reconciliation'?reconciliation.map(reconcile):page==='budget-reporting'?budgets.map(budgetRow):page==='kyc-consolidation'?customers.map(r=>classifyCustomer(r)):controls.map(controlStatus);
 const key=page==='budget-reporting'?'category':'status';
 const branch=state.branch||'All branches',segment=state.segment||'All';
 const scoped=all.filter(r=>branch==='All branches'||r.branch===branch);
 const rows=scoped.filter(r=>segment==='All'||r[key]===segment);
 const bySegment=all.filter(r=>segment==='All'||r[key]===segment);
 const needs=r=>page==='reconciliation'?r.status!=='Matched':page==='kyc-consolidation'?r.status!=='No duplicate found':r.status!=='Closed';
 const branchValues=branches.map(name=>{const r=bySegment.filter(r=>r.branch===name);return {name,value:page==='budget-reporting'?total(r,'actual'):r.filter(needs).length,budget:total(r,'budget')}});
 const groupValues=config[page].groups.map(name=>{const r=scoped.filter(r=>r[key]===name);return {name,value:page==='budget-reporting'?total(r,'variance'):r.length}});
 let metrics,insight;
 if(page==='reconciliation'){
  const missing=rows.filter(r=>r.posted===null),exceptions=rows.filter(needs);
  metrics=[['Match rate',pct(rows.length-exceptions.length,rows.length),'Matched / records in view'],['Exceptions',exceptions.length,'Records to investigate'],['Missing expected fees',cash(total(missing,'expected')),'Not included in known difference'],['Known difference',rows.some(r=>r.variance!==null)?cash(total(rows,'variance')):'n.a.','Posted minus expected; known pairs']];
  insight=`${exceptions.length} of ${rows.length} records need review. ${missing.length} missing postings represent ${cash(total(missing,'expected'))} in expected fees. ${rows.some(r=>r.variance!==null)?'Known pairs have a net difference of '+cash(total(rows,'variance'))+'.':'No complete pairs in this view; a net difference cannot be calculated.'}`;
 }else if(page==='budget-reporting'){
  const b=total(rows,'budget'),a=total(rows,'actual');metrics=[['Budget',cash(b),'Selected expense lines'],['Actual expenditure',cash(a),'Selected expense lines'],['Cost variance',cash(a-b),'Positive = overspend'],['Variance rate',pct(a-b,b),'Total variance / total budget']];
  const ranked=config[page].groups.map(name=>({name,value:total(rows.filter(r=>r.category===name),'variance')})).sort((a,b)=>b.value-a.value);
  insight=`${cash(Math.abs(a-b))} ${a>=b?'over':'under'} budget (${pct(a-b,b)}). ${ranked[0].name} has the largest cost variance at ${cash(ranked[0].value)}. Trace invoices and approvals before attributing a cause.`;
 }else if(page==='kyc-consolidation'){
  metrics=[['Customer IDs',rows.length,'Fictional records in view'],['Duplicate candidates',rows.filter(r=>r.status==='Duplicate candidate').length,'Records, not confirmed removals'],['Identity conflicts',rows.filter(r=>r.status==='Identity conflict').length,'Same document, conflicting details'],['Incomplete identities',rows.filter(r=>r.status==='Incomplete identity').length,'Missing required matching fields']];
  insight=`${rows.filter(needs).length} of ${rows.length} IDs need review. Matching still includes other branches. Exact matches are candidates for validation; conflicts and missing fields require separate follow-up.`;
 }else{
  const closed=rows.filter(r=>r.status==='Closed').length;metrics=[['Unclosed findings',rows.length-closed,'All statuses except Closed'],['Overdue actions',rows.filter(r=>r.overdue).length,'Unclosed; due before 30 Sep'],['Failed retests',rows.filter(r=>r.status==='Retest failed').length,'Remediation not yet effective'],['Closed after retest',closed,'Evidence + completed action + pass']];
  insight=`${rows.length-closed} findings remain unclosed; ${rows.filter(r=>r.overdue).length} are overdue. Prioritize failed retests and missing evidence. Action completion alone is not sufficient for closure.`;
 }
 if(!rows.length)insight='No records match this combination. Click the selected chart item again to clear it, or choose Reset overview.';
 return {all,rows,branch,segment,branchValues,groupValues,metrics,insight};
}
export const rowID=r=>r.id||`${r.branch}-${r.category}`;
export function detail(page,r,m){
 if(!r)return ['VIEW SUMMARY',m.insight,'Click a record to inspect the evidence and next action.'];
 if(page==='reconciliation')return [r.id+' · '+r.status,`Expected: ${cash(r.expected)}. Posted: ${cash(r.posted)}. Difference: ${r.variance===null?'not measurable until the missing posting is traced':cash(r.variance)}.`,r.status==='Matched'?'No amount difference found. Retain the source documentation.':r.posted===null?'Trace the posting in the transaction history and obtain source evidence before proposing an adjustment.':'Check the fee schedule and supporting authorization. Determine the cause before adjusting the amount.'];
 if(page==='budget-reporting')return [r.branch+' · '+r.category,`Budget ${cash(r.budget)}; actual ${cash(r.actual)}. Variance ${cash(r.variance)} (${pct(r.variance,r.budget)}).`,'Compare invoices, timing, and approval records with the budget assumptions. The variance does not establish its own cause.'];
 if(page==='kyc-consolidation'){
  const peers=m.all.filter(x=>x.id!==r.id&&x.document.trim().toUpperCase()===r.document.trim().toUpperCase()&&r.document.trim());
  return [r.id+' · '+r.status,`Document: ${r.document.trim()||'missing'}. DOB: ${r.dob||'missing'}. ${peers.length?'Related: '+peers.map(x=>x.id+' ('+x.branch+', DOB '+x.dob+')').join('; '):'No shared document found.'}`,r.status==='Duplicate candidate'?'Name, document and DOB match. Ask the branches to validate supporting documents before any consolidation.':r.status==='Identity conflict'?'Conflicting identity details. Verify original documents with both branches; do not merge automatically.':r.status==='Incomplete identity'?'Obtain the missing identity field and rerun validation.':'No duplicate identified by this limited exact-match rule.'];
 }
 return [r.id+' · '+r.status,`${r.finding} Evidence: ${r.evidence}. Action: ${r.action}. Retest: ${r.retest}. Due: ${r.due}.`,`${r.owner}: ${r.recommendation}`];
}
const text=(x,y,s,size=14,color='#213f48',weight=400)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}">${e(s)}</text>`;
const rect=(x,y,w,h,fill,rx=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
function wrap(x,y,s,width=49,size=14,color='#516876'){
 let lines=[],line='';for(const word of s.split(' ')){if((line+' '+word).trim().length>width){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);
 return lines.map((l,i)=>text(x,y+i*21,l,size,color)).join('');
}
const button=(kind,value,label,content,active=false)=>`<g role="button" tabindex="0" data-action="${kind}" data-value="${e(value)}" aria-label="${e(label)}" aria-pressed="${active}" style="cursor:pointer"><title>${e(label)}</title>${content}</g>`;
export function renderDashboard(page,state={},caption=''){
 const m=model(page,state),cfg=config[page],offset=Math.min(state.offset||0,Math.max(0,Math.floor((m.rows.length-1)/4)*4));
 const chosen=m.rows.find(r=>rowID(r)===state.selected),d=detail(page,chosen,m);
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 790" width="1200" height="790" font-family="Arial, sans-serif" role="group" aria-label="${e(cfg.title)}"><title>${e(cfg.title)} interactive dashboard</title>${rect(0,0,1200,790,'#edf2f6',0)}${rect(0,0,1200,90,'#173b4b',0)}${text(26,37,cfg.title,25,'#fff',700)}${text(26,65,cfg.period,12,'#c6dae5')}${button('reset','', 'Reset dashboard',rect(1038,23,135,40,'#33586a',6)+text(1056,48,'Reset overview',13,'#fff'))}`;
 svg+=text(26,118,`${m.branch}  /  ${m.segment}  /  ${m.rows.length} records`,13,'#34596b',700)+text(790,118,'CLICK A CHART → INSPECT THE RECORDS',11,'#567484');
 m.metrics.forEach(([label,value,note],i)=>{const x=26+i*292;svg+=rect(x,134,280,105,'#fff')+text(x+17,160,label,12,'#526c7b')+text(x+17,197,value,30,'#153f50',700)+text(x+17,222,note,10,'#677e8b');});
 svg+=rect(26,255,560,245,'#fff')+rect(602,255,572,245,'#fff')+text(46,286,cfg.branchTitle,16,'#173b4b',700)+text(622,286,cfg.chart,16,'#173b4b',700);
 const max=Math.max(...m.branchValues.flatMap(x=>[x.value,x.budget]),1);
 m.branchValues.forEach((r,i)=>{const y=312+i*42,active=r.name===m.branch,budget=page==='budget-reporting';
 svg+=button('branch',r.name,`Filter branch ${r.name}`,rect(38,y-14,536,39,active?'#e2f0f4':'#f8fafc',5)+text(50,y+8,r.name,13,'#23495c',active?700:400)+rect(128,y-6,Math.max(0,r.value/max*310),budget?10:20,'#299d9a',3)+(budget?rect(128,y+7,Math.max(0,r.budget/max*310),8,'#bdccd6',2):'')+text(454,y+8,budget?cash(r.value):r.value+' records',12,'#264f60',700),active);
 });
 svg+=text(46,486,page==='budget-reporting'?'TEAL  Actual expenditure     GRAY  Budget':'All branches · selected review category',10,'#607985')+text(622,486,`${m.branch} · all categories shown for comparison`,10,'#607985');
 const gmax=Math.max(...m.groupValues.map(r=>Math.abs(r.value)),1);
 m.groupValues.forEach((r,i)=>{const y=313+i*33,active=r.name===m.segment,good=['Matched','Closed','No duplicate found'].includes(r.name),budget=page==='budget-reporting';
 svg+=button('segment',r.name,`Filter ${r.name}`,rect(614,y-14,548,30,active?'#e2f0f4':'#f8fafc',4)+text(625,y+6,r.name,12,'#23495c',active?700:400)+rect(809,y-7,Math.max(0,Math.abs(r.value)/gmax*233),14,good?'#91b8a0':r.value<0?'#8db49e':'#ce9560',3)+text(1060,y+6,budget?cash(r.value):r.value,12,'#264f60',700),active);
 });
 svg+=rect(26,516,560,222,'#fff')+rect(602,516,572,222,'#fff')+text(46,546,'Record explorer',16,'#173b4b',700)+text(344,546,`${m.rows.length?offset+1:0}–${Math.min(offset+4,m.rows.length)} of ${m.rows.length}`,12,'#607985');
 svg+=button('prev','', 'Previous records',rect(447,527,53,27,'#edf2f6',5)+text(461,546,'Prev',12))+button('next','', 'Next records',rect(510,527,53,27,'#edf2f6',5)+text(521,546,'Next',12));
 if(!m.rows.length)svg+=text(46,595,'No records in this selection. Reset to explore again.',13);
 m.rows.slice(offset,offset+4).forEach((r,i)=>{const y=574+i*36,id=rowID(r),label=page==='budget-reporting'?cash(r.variance):r.status;svg+=button('row',id,`Inspect ${id}`,rect(38,y-14,536,33,chosen&&rowID(chosen)===id?'#e2f0f4':'#f7f9fb',4)+text(49,y+6,id,12,'#23495c',600)+text(228,y+6,r.branch,12)+text(302,y+6,label,11)+text(545,y+6,'→',15),chosen&&rowID(chosen)===id);});
 svg+=text(622,543,chosen?'RECORD DETAIL & NEXT ACTION':'ANALYST’S FINDING',10,'#367586',700)+wrap(622,567,d[0],65,14,'#173b4b')+wrap(622,594,d[1],71,12)+wrap(622,673,d[2],71,12,'#216961');
 svg+=text(26,765,'Fictional portfolio data · Click the same chart item again to clear it · No source records are changed',11,'#607985');
 if(caption)svg+=rect(0,746,1200,44,'#173b4b',0)+text(25,774,caption,17,'#fff',600);
 return svg+'</svg>';
}
export function act(state,kind,value,page){
 const next={...state};
 if(kind==='reset')return {branch:'All branches',segment:'All',offset:0,selected:null};
 if(kind==='branch'){next.branch=state.branch===value?'All branches':value;next.offset=0;next.selected=null;}
 if(kind==='segment'){next.segment=state.segment===value?'All':value;next.offset=0;next.selected=null;}
 if(kind==='row')next.selected=value;
 if(kind==='next')next.offset=Math.min((state.offset||0)+4,Math.max(0,Math.floor((model(page,state).rows.length-1)/4)*4));
 if(kind==='prev')next.offset=Math.max(0,(state.offset||0)-4);
 return next;
}
