// All demonstration records are fictional. Historical scope is documented separately.
export const branches = ['North', 'South', 'East', 'West'];
export const reconciliation = [
  ['TX-001','North',15,15],['TX-002','North',25,30],['TX-003','North',10,10],['TX-004','North',20,null],
  ['TX-005','South',15,15],['TX-006','South',25,25],['TX-007','South',10,5],['TX-008','South',0,0],
  ['TX-009','East',20,20],['TX-010','East',15,null],['TX-011','East',25,25],['TX-012','East',10,10],
  ['TX-013','West',15,20],['TX-014','West',20,20],['TX-015','West',25,25],['TX-016','West',10,10]
].map(([id,branch,expected,posted])=>({id,branch,expected,posted}));
export const budgets = branches.flatMap((branch,i)=>[
  {branch,category:'People',budget:120000+i*12000,actual:123000+i*11500},
  {branch,category:'Premises',budget:32000+i*2500,actual:31500+i*2900},
  {branch,category:'Technology',budget:18000+i*1800,actual:21000+i*1900},
  {branch,category:'Operations',budget:22000+i*2300,actual:21400+i*3300}
]);
export const customers = [
  ['CID-001','North','DEMO-001','Sample Customer 01','1985-04-12'],
  ['CID-101','East',' demo-001 ','sample customer 01 ','1985-04-12'],
  ['CID-002','South','DEMO-002','Sample Customer 02','1979-08-03'],
  ['CID-102','West','DEMO-002','Sample Customer 02','1980-08-03'],
  ['CID-003','West','DEMO-003','Sample Customer 03','1990-11-22'],
  ['CID-103','North','DEMO-003','Sample Customer 03','1990-11-22'],
  ['CID-004','North','','Sample Customer 04','1988-02-09'],
  ['CID-005','East','DEMO-005','Sample Customer 05','1975-06-17'],
  ['CID-006','South','DEMO-006','Sample Customer 06','1992-01-25'],
  ['CID-106','East','DEMO-006','SAMPLE CUSTOMER 06','1992-01-25'],
  ['CID-007','West','DEMO-007','Sample Customer 07','1983-09-14'],
  ['CID-008','North','DEMO-008','Sample Customer 08','1995-12-02'],
  ['CID-009','South','DEMO-009','Sample Customer 09',''],
  ['CID-010','East','DEMO-010','Sample Customer 10','1987-05-30'],
  ['CID-011','West','DEMO-011','Sample Customer 11','1981-07-07'],
  ['CID-012','North','DEMO-012','Sample Customer 12','1993-03-19']
].map(([id,branch,document,name,dob])=>({id,branch,document,name,dob}));
export const controls = [
  ['CTL-01','North','Dual approval','High','No','In progress','Pending','Branch operations','2026-09-25','Approval evidence was missing for a sampled adjustment.','Obtain the approval trail and retest the exception.'],
  ['CTL-02','North','Daily reconciliation','Medium','Yes','Complete','Pass','Finance operations','2026-09-26','Reconciliation was late; the corrective schedule has been retested.','Retain the revised schedule and follow-up evidence.'],
  ['CTL-03','North','Access review','High','Yes','Complete','Pending','IT controls','2026-10-05','Access review was completed after the review deadline.','Independently retest the updated access-review process.'],
  ['CTL-04','South','Dual approval','High','Yes','Complete','Pass','Branch operations','2026-09-23','Approval routing was corrected and independently retested.','Retain signed approval and retest evidence.'],
  ['CTL-05','South','Daily reconciliation','Medium','Yes','In progress','Pending','Finance operations','2026-10-03','Two reconciliation differences need supporting documents.','Resolve the differences and document reviewer sign-off.'],
  ['CTL-06','South','Access review','High','No','Not started','Pending','IT controls','2026-09-28','Evidence of the quarterly access review was unavailable.','Collect the review evidence and investigate the gap.'],
  ['CTL-07','East','Dual approval','High','Yes','Complete','Pass','Branch operations','2026-09-24','A missing approver configuration was corrected and retested.','Monitor the next approval cycle.'],
  ['CTL-08','East','Daily reconciliation','Medium','Yes','Complete','Fail','Finance operations','2026-09-29','The retest found an unreconciled balance after remediation.','Reopen the corrective action and repeat testing.'],
  ['CTL-09','East','Access review','High','Yes','In progress','Pending','IT controls','2026-10-07','Review ownership was not documented.','Assign a review owner and complete the review.'],
  ['CTL-10','West','Dual approval','High','Yes','Complete','Pass','Branch operations','2026-09-26','The approval checklist was corrected and retested.','Retain checklist evidence.'],
  ['CTL-11','West','Daily reconciliation','Medium','Yes','Complete','Pass','Finance operations','2026-09-27','Reconciliation evidence is complete and retested.','Maintain the daily review schedule.'],
  ['CTL-12','West','Access review','High','Yes','Complete','Pending','IT controls','2026-10-02','Access removals are documented; independent retesting is pending.','Complete the independent retest before closure.']
].map(([id,branch,control,risk,evidence,action,retest,owner,due,finding,recommendation])=>({id,branch,control,risk,evidence,action,retest,owner,due,finding,recommendation}));
export const normalize = value => String(value??'').trim().toUpperCase();
export function reconcile(row){
  if(row.expected==null)return {...row,variance:null,status:'Missing expectation'};
  if(row.posted==null)return {...row,variance:null,status:'Missing posting'};
  const variance=Math.round((row.posted-row.expected)*100)/100;
  return {...row,variance,status:variance===0?'Matched':'Amount mismatch'};
}
export function budgetRow(row){const variance=row.actual-row.budget;return {...row,variance,percent:row.budget===0?null:variance/row.budget};}
export function classifyCustomer(row,all=customers){
  const doc=normalize(row.document), name=normalize(row.name), dob=row.dob;
  if(!doc||!name||!dob)return {...row,status:'Incomplete identity'};
  const peers=all.filter(r=>r.id!==row.id&&normalize(r.document)===doc);
  if(peers.some(r=>normalize(r.name)!==name||r.dob!==dob))return {...row,status:'Identity conflict'};
  if(peers.some(r=>normalize(r.name)===name&&r.dob===dob))return {...row,status:'Duplicate candidate'};
  return {...row,status:'No duplicate found'};
}
export function controlStatus(row){
  let status='Open';
  if(row.evidence!=='Yes')status='Evidence required';
  else if(row.retest==='Fail')status='Retest failed';
  else if(row.action==='Complete'&&row.retest==='Pass')status='Closed';
  else if(row.action==='Complete')status='Awaiting retest';
  return {...row,status,overdue:status!=='Closed'&&row.due<'2026-09-30'};
}
