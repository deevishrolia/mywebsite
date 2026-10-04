import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool';
import {reconciliation,budgets,customers,controls,reconcile,budgetRow,classifyCustomer,controlStatus} from '../assets/js/models.mjs';
const root=new URL('../',import.meta.url).pathname;
const out=root+'outputs/01a104d8-79cb-7401-9cfc-f7e0b7c1290b';
const downloads=root+'assets/downloads';
await fs.mkdir(out,{recursive:true});
await fs.mkdir(downloads,{recursive:true});
const wb=Workbook.create();
const sheets=['Reconciliation','Branch budget','KYC matching','Control follow-up'].map(n=>wb.worksheets.add(n));
const ink='#183D3D',muted='#52665E',blue='#174EA6';
function base(s,title,description,lastCol,lastRow){
 s.showGridLines=false;s.tabColor=ink;
 const grid=s.getRange(`A1:${lastCol}${lastRow}`);
 grid.format.font={name:'Arial',size:11,color:ink};grid.format.rowHeight=24;grid.format.verticalAlignment='center';
 grid.format.columnWidth=16;
 s.getRange('A2').values=[[title]];s.getRange('A2').format.font={size:16,bold:true,color:ink};s.getRange('A2').format.rowHeight=32;
 s.getRange('A3').values=[[description]];s.getRange('A3').format.font={size:10,italic:true,color:muted};
 s.getRange(`A9:${lastCol}9`).format.borders={bottom:{style:'thin',color:'#CCD8C8'}};
 s.getRange(`A11:${lastCol}11`).format={fill:ink,font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},rowHeight:34,wrapText:true,horizontalAlignment:'center',verticalAlignment:'center'};
 s.freezePanes.freezeRows(11);s.freezePanes.freezeColumns(2);
}
function summary(s,labelCell,valueCell,label,formula,format='#,##0'){
 s.getRange(labelCell).values=[[label]];s.getRange(labelCell).format.font={size:10,color:muted};
 s.getRange(valueCell).formulas=[[formula]];s.getRange(valueCell).setNumberFormat(format);s.getRange(valueCell).format.font={size:14,bold:true};
}
function conditional(s,range){
 s.getRange(range).conditionalFormats.add('containsText',{text:'Missing',format:{fill:'#F9E8E3',font:{color:'#914F3B'}}});
 s.getRange(range).conditionalFormats.add('containsText',{text:'conflict',format:{fill:'#F9E8E3',font:{color:'#914F3B'}}});
 s.getRange(range).conditionalFormats.add('containsText',{text:'candidate',format:{fill:'#FB EFD9'.replace(' ',''),font:{color:'#826020'}}});
 s.getRange(range).conditionalFormats.add('containsText',{text:'failed',format:{fill:'#F9E8E3',font:{color:'#914F3B'}}});
}
const [r,b,k,c]=sheets;
base(r,'Member account and fee reconciliation','Source: fictional portfolio transactions. USD. Blank posted amount means missing, not zero.','H',29);
r.getRange('A11:F11').values=[['Transaction ID','Branch','Expected fee','Posted fee','Difference','Review result']];
r.getRange('A12:D27').values=reconciliation.map(x=>[x.id,x.branch,x.expected,x.posted]);
r.getRange('A12:D27').format.font={color:blue};r.getRange('C12:E27').setNumberFormat('$#,##0.00');
r.getRange('E12').formulas=[['=IF(OR(ISBLANK(C12),ISBLANK(D12)),"",D12-C12)']];r.getRange('E12:E27').fillDown();
r.getRange('F12').formulas=[['=IF(ISBLANK(C12),"Missing expectation",IF(ISBLANK(D12),"Missing posting",IF(E12=0,"Matched","Amount mismatch")))']];r.getRange('F12:F27').fillDown();
r.getRange('F1:F29').format.columnWidth=25;r.getRange('G1:G29').format.columnWidth=22;r.getRange('H1:H29').format.columnWidth=15;
summary(r,'A5','B5','Records','=COUNTA(A12:A27)');summary(r,'D5','E5','Exceptions','=COUNTIFS(F12:F27,"<>Matched")');summary(r,'G5','H5','Missing postings','=COUNTIFS(F12:F27,"Missing posting")');
summary(r,'A7','B7','Expected fees','=SUM(C12:C27)','$#,##0.00');summary(r,'D7','E7','Known posted','=SUM(D12:D27)','$#,##0.00');summary(r,'G7','H7','Known difference','=SUM(E12:E27)','$#,##0.00');
r.getRange('A9').values=[['Blue text: editable inputs. Difference is calculated only when both amounts are present.']];r.getRange('A9').format.font={size:10,color:muted};conditional(r,'F12:F27');

base(b,'Branch budget and financial reporting','Source: fictional Q1 2026 expense data. USD. Positive cost variance means overspending.','M',29);
b.getRange('A11:F11').values=[['Branch','Expense category','Budget','Actual','Cost variance','Variance / budget']];
b.getRange('A12:D27').values=budgets.map(x=>[x.branch,x.category,x.budget,x.actual]);b.getRange('A12:D27').format.font={color:blue};
b.getRange('E12').formulas=[['=D12-C12']];b.getRange('E12:E27').fillDown();b.getRange('F12').formulas=[['=IF(C12=0,"n.a.",E12/C12)']];b.getRange('F12:F27').fillDown();
b.getRange('C12:E27').setNumberFormat('$#,##0');b.getRange('F12:F27').setNumberFormat('0.0%');b.getRange('B1:B29').format.columnWidth=20;b.getRange('F1:F29').format.columnWidth=19;
summary(b,'A5','B5','Budget','=SUM(C12:C27)','$#,##0');summary(b,'D5','E5','Actual','=SUM(D12:D27)','$#,##0');summary(b,'G5','H5','Cost variance','=SUM(E12:E27)','$#,##0');summary(b,'G7','H7','Variance rate','=IF(B5=0,"n.a.",H5/B5)','0.0%');
b.getRange('A9').values=[['Blue text: editable inputs. The variance rate uses total variance divided by total budget.']];b.getRange('A9').format.font={size:10,color:muted};
b.getRange('E12:E27').conditionalFormats.add('cellIs',{operator:'greaterThan',formula:0,format:{fill:'#FBEFD9',font:{color:'#826020'}}});
b.getRange('H25:J25').values=[['Branch','Budget','Actual']];b.getRange('H26:H29').values=[['North'],['South'],['East'],['West']];
b.getRange('I26:J26').formulas=[['=SUMIFS($C$12:$C$27,$A$12:$A$27,H26)','=SUMIFS($D$12:$D$27,$A$12:$A$27,H26)']];b.getRange('I26:J29').fillDown();b.getRange('I26:J29').setNumberFormat('$#,##0');
const chart=b.charts.add('bar',b.getRange('H25:J29'));chart.title='Budget and actual costs (USD)';chart.setPosition('H11','N23');chart.titleTextStyle.typeface='Arial';chart.titleTextStyle.fontSize=12;chart.xAxis={axisType:'textAxis',textStyle:{typeface:'Arial',fontSize:10}};chart.yAxis={numberFormatCode:'$#,##0',numberFormatSourceLinked:false,textStyle:{typeface:'Arial',fontSize:10}};chart.series.items[0].fill='#AABFC0';chart.series.items[1].fill='#315E63';

base(k,'KYC identity matching','Source: fictional identities. Candidate counts include every record in each matching group. No automatic merging.','J',29);
k.getRange('A11:J11').values=[['Customer ID','Branch','Document number','Customer name','Date of birth','Normalized document','Normalized name','Same document','Exact identity','Review result']];
k.getRange('A12:E27').values=customers.map(x=>[x.id,x.branch,x.document,x.name,x.dob?new Date(x.dob+'T00:00:00Z'):null]);k.getRange('A12:E27').format.font={color:blue};k.getRange('E12:E27').setNumberFormat('yyyy-mm-dd');
k.getRange('F12:J12').formulas=[['=UPPER(TRIM(C12))','=UPPER(TRIM(D12))','=COUNTIFS($F$12:$F$27,F12)','=COUNTIFS($F$12:$F$27,F12,$G$12:$G$27,G12,$E$12:$E$27,E12)','=IF(OR(C12="",D12="",E12=""),"Incomplete identity",IF(H12>I12,"Identity conflict",IF(I12>1,"Duplicate candidate","No duplicate found")))']];k.getRange('F12:J27').fillDown();
for(const col of ['D','G'])k.getRange(`${col}1:${col}29`).format.columnWidth=25;
k.getRange('J1:J29').format.columnWidth=26;k.getRange('A1:C29').format.columnWidth=15;k.getRange('H1:I29').format.columnWidth=16;
summary(k,'A5','B5','Records','=COUNTA(A12:A27)');summary(k,'D5','E5','Duplicate candidates','=COUNTIFS(J12:J27,"Duplicate candidate")');summary(k,'G5','H5','Identity conflicts','=COUNTIFS(J12:J27,"Identity conflict")');summary(k,'I7','J7','Incomplete','=COUNTIFS(J12:J27,"Incomplete identity")');
k.getRange('A8').values=[['Exact identity = normalized document + normalized name + DOB. Conflicting identities take priority over duplicate candidates.']];k.getRange('A8').format.font={size:10,color:muted};conditional(k,'J12:J27');

base(c,'Internal controls and audit follow-up','Source: fictional audit findings. Closure requires evidence, a completed action, and a passed retest.','J',25);
c.getRange('A11:J11').values=[['Test ID','Branch','Control','Severity','Evidence available','Action status','Retest result','Due date','Review status','Due-date review']];
c.getRange('A12:H23').values=controls.map(x=>[x.id,x.branch,x.control,x.risk,x.evidence,x.action,x.retest,new Date(x.due+'T00:00:00Z')]);c.getRange('A12:H23').format.font={color:blue};c.getRange('H12:H23').setNumberFormat('yyyy-mm-dd');
c.getRange('I12:J12').formulas=[['=IF(E12<>"Yes","Evidence required",IF(G12="Fail","Retest failed",IF(AND(F12="Complete",G12="Pass"),"Closed",IF(F12="Complete","Awaiting retest","Open"))))','=IF(AND(I12<>"Closed",H12<$B$7),"Overdue","")']];c.getRange('I12:J23').fillDown();
c.getRange('C1:C25').format.columnWidth=24;c.getRange('I1:J25').format.columnWidth=23;c.getRange('E1:G25').format.columnWidth=18;c.getRange('H1:H25').format.columnWidth=16;
c.getRange('E12:E23').dataValidation={rule:{type:'list',values:['Yes','No']}};c.getRange('F12:F23').dataValidation={rule:{type:'list',values:['Not started','In progress','Complete']}};c.getRange('G12:G23').dataValidation={rule:{type:'list',values:['Pending','Pass','Fail']}};
summary(c,'A5','B5','Findings','=COUNTA(A12:A23)');summary(c,'D5','E5','Closed','=COUNTIFS(I12:I23,"Closed")');summary(c,'G5','H5','Awaiting retest','=COUNTIFS(I12:I23,"Awaiting retest")');summary(c,'I7','J7','Overdue & open','=COUNTIFS(J12:J23,"Overdue")');
c.getRange('A7').values=[['Review date']];c.getRange('B7').values=[[new Date('2026-09-30T00:00:00Z')]];c.getRange('B7').setNumberFormat('yyyy-mm-dd');c.getRange('B7').format.font={color:blue};
c.getRange('D7').values=[['Blue text: editable evidence and action inputs.']];c.getRange('D7').format.font={size:10,color:muted};conditional(c,'I12:J23');

// Verify representative input changes before restoring the delivered sample.
const before=r.getRange('E5').values[0][0];r.getRange('D13').values=[[25]];wb.recalculate();assert.equal(r.getRange('E5').values[0][0],before-1);r.getRange('D13').values=[[30]];
c.getRange('F12:G12').values=[['Complete','Pass']];wb.recalculate();assert.equal(c.getRange('I12').values[0][0],'Evidence required');c.getRange('F12:G12').values=[['In progress','Pending']];
c.getRange('G14').values=[['Pass']];wb.recalculate();assert.equal(c.getRange('I14').values[0][0],'Closed');c.getRange('G14').values=[['Pending']];
b.getRange('D12').values=[[120000]];wb.recalculate();assert.equal(b.getRange('E12').values[0][0],0);b.getRange('D12').values=[[123000]];
wb.recalculate();
assert.equal(r.getRange('B7').values[0][0],260);assert.equal(r.getRange('E7').values[0][0],230);assert.equal(r.getRange('E5').values[0][0],5);
assert.equal(k.getRange('E5').values[0][0],6);assert.equal(k.getRange('H5').values[0][0],2);assert.equal(k.getRange('J7').values[0][0],2);
assert.equal(c.getRange('E5').values[0][0],5);assert.equal(c.getRange('H5').values[0][0],2);assert.equal(c.getRange('J7').values[0][0],3);
const expectedBudget=budgets.reduce((n,x)=>n+x.budget,0),expectedActual=budgets.reduce((n,x)=>n+x.actual,0);
assert.equal(b.getRange('B5').values[0][0],expectedBudget);assert.equal(b.getRange('E5').values[0][0],expectedActual);
console.log((await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:30},summary:'Final formula error scan'})).ndjson);
for(const [i,s] of sheets.entries()){
 console.log((await wb.inspect({kind:'table',range:`'${s.name}'!A5:J7`,include:'values,formulas',tableMaxRows:3,tableMaxCols:10,maxChars:1600})).ndjson);
 const preview=await wb.render({sheetName:s.name,range:i===1?'A1:N30':i===0?'A1:H28':i===2?'A1:J28':'A1:J24',scale:1,format:'png'});
 await fs.writeFile(out+`/sheet-${i+1}.png`,new Uint8Array(await preview.arrayBuffer()));
}
const file=await SpreadsheetFile.exportXlsx(wb);await file.save(out+'/banking-analysis-pack.xlsx');await fs.copyFile(out+'/banking-analysis-pack.xlsx',downloads+'/banking-analysis-pack.xlsx');

const datasets=[['reconciliation',reconciliation],['budget-reporting',budgets],['kyc-consolidation',customers],['internal-controls',controls]];
const q=value=>value===null?'NULL':typeof value==='number'?String(value):"'"+String(value).replaceAll("'","''")+"'";
const csv=value=>value===null?'':('"'+String(value).replaceAll('"','""')+'"');
const selects={
 'reconciliation':`SELECT *, CASE WHEN expected IS NULL OR posted IS NULL THEN NULL ELSE ROUND(posted-expected,2) END AS variance, CASE WHEN expected IS NULL THEN 'Missing expectation' WHEN posted IS NULL THEN 'Missing posting' WHEN ROUND(posted-expected,2)=0 THEN 'Matched' ELSE 'Amount mismatch' END AS status FROM demo_reconciliation ORDER BY id;`,
 'budget-reporting':`SELECT *, actual-budget AS variance, CASE WHEN budget=0 THEN NULL ELSE (actual-budget)*1.0/budget END AS percent FROM demo_budget_reporting ORDER BY branch, category;`,
 'kyc-consolidation':`WITH normalized AS (SELECT *, UPPER(TRIM(document)) AS doc_key, UPPER(TRIM(name)) AS name_key FROM demo_kyc_consolidation) SELECT a.id,a.branch,a.document,a.name,a.dob, CASE WHEN a.doc_key='' OR a.name_key='' OR a.dob='' THEN 'Incomplete identity' WHEN EXISTS (SELECT 1 FROM normalized b WHERE b.id<>a.id AND b.doc_key=a.doc_key AND (b.name_key<>a.name_key OR b.dob<>a.dob)) THEN 'Identity conflict' WHEN EXISTS (SELECT 1 FROM normalized b WHERE b.id<>a.id AND b.doc_key=a.doc_key AND b.name_key=a.name_key AND b.dob=a.dob) THEN 'Duplicate candidate' ELSE 'No duplicate found' END AS status FROM normalized a ORDER BY a.id;`,
 'internal-controls':`WITH classified AS (SELECT *, CASE WHEN evidence<>'Yes' THEN 'Evidence required' WHEN retest='Fail' THEN 'Retest failed' WHEN action='Complete' AND retest='Pass' THEN 'Closed' WHEN action='Complete' THEN 'Awaiting retest' ELSE 'Open' END AS status FROM demo_internal_controls) SELECT *, CASE WHEN status<>'Closed' AND due<'2026-09-30' THEN 1 ELSE 0 END AS overdue FROM classified ORDER BY id;`
};
const expected={};
for(const [id,rows] of datasets){
 const keys=Object.keys(rows[0]), table='demo_'+id.replaceAll('-','_');
 await fs.writeFile(downloads+'/'+id+'.csv',[keys.map(csv).join(','),...rows.map(row=>keys.map(key=>csv(row[key])).join(','))].join('\n')+'\n');
 const schema=keys.map(key=>'"'+key+'" '+(rows.some(r=>typeof r[key]==='number')?'REAL':'TEXT')).join(', ');
 const script=`-- Darshna Vishrolia portfolio demonstration\n-- Fictional data only. Run in a fresh SQLite session. Creates a temporary table.\n-- Monetary values are USD. Counts refer to the sample, not an employer's data.\nCREATE TEMP TABLE ${table} (${schema});\nINSERT INTO ${table} VALUES\n`+rows.map(row=>'('+keys.map(key=>q(row[key])).join(', ')+')').join(',\n')+';\n\n-- Analysis\n'+selects[id]+'\n';
 await fs.writeFile(downloads+'/'+id+'.sql',script);
 expected[id]=rows.map(row=>id==='reconciliation'?reconcile(row):id==='budget-reporting'?budgetRow(row):id==='kyc-consolidation'?classifyCustomer(row):controlStatus(row));
}
console.log('Exported workbook, CSV inputs, SQL examples, and calculation controls.');
