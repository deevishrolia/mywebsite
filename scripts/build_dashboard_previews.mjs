import fs from 'node:fs/promises';
import sharp from 'sharp';
import {config,renderDashboard,model,act,rowID} from '../assets/js/dashboard-view.mjs';
const out=new URL('../assets/images/dashboards/',import.meta.url);
await fs.mkdir(out,{recursive:true});
const manifest={};
for(const [page,cfg] of Object.entries(config)){
 let state={branch:'All branches',segment:'All',offset:0,selected:null};
 const branch=page==='internal-controls'?'East':'North';
 const segment={'reconciliation':'Missing posting','budget-reporting':'Technology','kyc-consolidation':'Duplicate candidate','internal-controls':'Retest failed'}[page];
 const states=[{...state}];state=act(state,'branch',branch,page);states.push({...state});state=act(state,'segment',segment,page);states.push({...state});state=act(state,'row',rowID(model(page,state).rows[0]),page);states.push({...state});
 for(let i=0;i<states.length;i++){
  let svg=renderDashboard(page,states[i],`${i+1} / 4   ${cfg.steps[i]}`);
  if(i>0){
   const x=i===1?210:i===2?930:175;
   const y=i===1?(branch==='East'?406:322):i===2?313+cfg.groups.indexOf(segment)*33:584;
   const pointer=`<g aria-hidden="true"><circle cx="${x}" cy="${y}" r="20" fill="#f0b84d" opacity="0.3"/><path d="M ${x} ${y} l 0 23 l 6 -6 l 5 10 l 5 -3 l -5 -10 l 9 0 Z" fill="#fff" stroke="#173b4b" stroke-width="2"/></g>`;
   svg=svg.replace('</svg>',pointer+'</svg>');
  }
  await sharp(Buffer.from(svg)).png().toFile(new URL(`${page}-${i}.png`,out).pathname);
 }
 await sharp(Buffer.from(renderDashboard(page))).png().toFile(new URL(`${page}-poster.png`,out).pathname);
 manifest[page]={...cfg,frames:4};
}
await fs.writeFile(new URL('manifest.json',out),JSON.stringify(manifest,null,2));
console.log('Rendered four real dashboard states per project from the shared interactive dashboard renderer.');
