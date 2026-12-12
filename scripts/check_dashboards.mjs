import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {config,model,act,renderDashboard,detail,rowID} from '../assets/js/dashboard-view.mjs';
const initial={branch:'All branches',segment:'All',offset:0,selected:null};
assert.equal(model('budget-reporting',initial).metrics[2][1],'$25,600');
assert.equal(model('reconciliation',initial).metrics[0][1],'68.8%');
assert.equal(model('kyc-consolidation',initial).metrics[1][1],6);
assert.equal(model('internal-controls',initial).metrics[0][1],7);
for(const [page,cfg] of Object.entries(config)){
 const branch=page==='internal-controls'?'East':'North';
 const segment={'reconciliation':'Missing posting','budget-reporting':'Technology','kyc-consolidation':'Duplicate candidate','internal-controls':'Retest failed'}[page];
 let state=act(initial,'branch',branch,page);
 assert.equal(model(page,state).rows.length,page==='internal-controls'?3:page==='kyc-consolidation'?5:4);
 state=act(state,'segment',segment,page);
 assert.equal(model(page,state).rows.length,page==='kyc-consolidation'?2:1);
 const row=model(page,state).rows[0];state=act(state,'row',rowID(row),page);
 const svg=renderDashboard(page,state);
 assert.ok(svg.includes('RECORD DETAIL &amp; NEXT ACTION'));
 assert.ok(detail(page,row,model(page,state))[0].includes(rowID(row).split('-')[0]));
 assert.deepEqual(act(state,'reset','',page),initial);
 assert.equal(act(state,'branch',branch,page).branch,'All branches');
 assert.equal(act(state,'segment',segment,page).segment,'All');
 const paged=act(initial,'next','',page);assert.equal(paged.offset,4);assert.equal(act(paged,'prev','',page).offset,0);
 assert.ok(renderDashboard(page,paged).includes(rowID(model(page,paged).rows[4])));
 for(const br of ['All branches','North','South','East','West'])for(const group of ['All',...cfg.groups]){
  const s={...initial,branch:br,segment:group},m=model(page,s),svg=renderDashboard(page,s);
  assert.ok(m.rows.every(r=>(br==='All branches'||r.branch===br)&&(group==='All'||r.status===group||r.category===group)));
  assert.ok(!svg.includes('NaN')&&!svg.includes('undefined'));
  assert.ok(svg.includes('data-action="reset"'));
 }
 const html=await fs.readFile(new URL(`../projects/${page}.html`,import.meta.url),'utf8');
 assert.ok(!html.includes('<select')&&!html.includes('See the work'));
 assert.ok(html.indexOf('id="demo"')<html.indexOf('class="downloads'));
 assert.ok(html.indexOf('id="dashboard"')>html.indexOf('class="downloads'));
 assert.ok(html.includes(`${page}.gif`));
 console.log(`Passed ${page}: totals, chart selections, detail, pagination, reset, all branch/category combinations, GIF and page placement.`);
}
const missing=model('reconciliation',{branch:'North',segment:'Missing posting'});
assert.equal(missing.metrics[2][1],'$20');assert.equal(missing.metrics[3][1],'n.a.');
const match=model('kyc-consolidation',{branch:'North',segment:'Duplicate candidate'});
assert.ok(detail('kyc-consolidation',match.rows[0],match)[1].includes('CID-101 (East'));
const failed=model('internal-controls',{branch:'East',segment:'Retest failed'});
assert.equal(failed.metrics[1][1],1);assert.ok(detail('internal-controls',failed.rows[0],failed)[2].includes('Reopen'));
console.log('Passed missing-value, cross-branch identity, and failed-retest edge cases.');
