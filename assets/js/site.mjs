import {config,model,renderDashboard,act} from './dashboard-view.mjs';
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
const host=document.querySelector('#live-dashboard');
if(host&&config[page]){
 let state={branch:'All branches',segment:'All',offset:0,selected:null};
 function draw(focus){
  host.innerHTML=renderDashboard(page,state);
  const m=model(page,state);
  document.querySelector('#dashboard-status').textContent=`${m.branch}. ${m.segment}. ${m.rows.length} records. ${m.insight}`;
  if(focus)Array.from(host.querySelectorAll('[data-action]')).find(el=>el.dataset.action===focus.action&&el.dataset.value===focus.value)?.focus({preventScroll:true});
 }
 function handle(el){state=act(state,el.dataset.action,el.dataset.value,page);draw({action:el.dataset.action,value:el.dataset.value});}
 host.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el)handle(el);});
 host.addEventListener('keydown',e=>{const el=e.target.closest('[data-action]');if(el&&['Enter',' '].includes(e.key)){e.preventDefault();handle(el);}});
 draw();
}
