const state = {data:null,selected:null,view:'workspace'};
const $ = id => document.getElementById(id);
const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const readable = name => String(name).replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
const date = value => new Date(value).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
async function api(url,body) { const r=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const j=await r.json();if(!r.ok) throw new Error(j.error||'Request failed');return j; }
async function load() {state.data=await api('/api/state');if(!state.selected || !state.data.records.some(r=>r.id===state.selected))state.selected=state.data.records[0]?.id;render();}
function toast(message,bad=false){let el=$('toast');el.textContent=message;el.className='toast '+(bad?'bad':'');el.hidden=false;clearTimeout(window._toastTimeout);window._toastTimeout=setTimeout(()=>el.hidden=true,4200);}
function setView(v){state.view=v;document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===v));render();}
function select(id){state.selected=id;render();}
async function action(id,key){try{const result=await api('/api/action',{id,action:key});toast(result.message);await load();}catch(e){toast(e.message,true);}}
async function reset(){if(!confirm('Reset the local demo to its initial synthetic data?'))return;await api('/api/reset',{});await load();toast('Simulation reset');}
function render(){
 const {config,records,counts,audit}=state.data;
 document.title=config.title+' — Interactive Demo';
 $('app-title').textContent=config.title;$('app-subtitle').textContent=config.subtitle;$('domain').textContent=config.domain;
 const kpis=[{label:'Records in demo',value:counts.total,icon:'▦'}, {label:'Actions recorded',value:counts.auditedActions,icon:'↗'}, {label:'Workflow stages',value:config.steps.length,icon:'◇'}, {label:'Simulation mode',value:'ON',icon:'◉'}];
 $('kpis').innerHTML=kpis.map(k=>`<div class="kpi"><span class="kpi-icon">${k.icon}</span><div class="kpi-value">${esc(k.value)}</div><div class="kpi-label">${esc(k.label)}</div></div>`).join('');
 $('workspace').hidden=state.view!=='workspace';$('audit-screen').hidden=state.view!=='audit';$('about-screen').hidden=state.view!=='about';
 $('record-list').innerHTML=records.map(r=>`<button type="button" class="record ${r.id===state.selected?'selected':''}" data-id="${esc(r.id)}"><span class="record-title">${esc(r.subject)}</span><span class="record-meta"><span>${esc(r.id)} · ${esc(r.channel)}</span><span class="pill ${esc(r.status)}">${esc(readable(r.status))}</span></span></button>`).join('');
 const r=records.find(r=>r.id===state.selected);
 if(r){
  const basic=new Set(['id','subject','status','detail','customer','priority','channel','transcript','knowledge']);
  const extra=Object.entries(r).filter(([k])=>!basic.has(k)).map(([k,v])=>`<div class="detail-item"><span>${esc(readable(k))}</span><strong>${esc(Array.isArray(v)?v.join(', '):v)}</strong></div>`).join('');
  $('detail').innerHTML=`<div class="detail-heading"><div><span class="eyebrow">${esc(r.id)} · ${esc(r.channel)}</span><h2>${esc(r.subject)}</h2><p>${esc(r.detail)}</p></div><span class="pill large ${esc(r.status)}">${esc(readable(r.status))}</span></div><div class="detail-grid"><div class="detail-item"><span>Customer</span><strong>${esc(r.customer)}</strong></div><div class="detail-item"><span>Priority</span><strong>${esc(r.priority)}</strong></div>${extra}</div>${r.knowledge?`<div class="insight"><strong>Approved knowledge guidance</strong><p>${esc(r.knowledge)}</p></div>`:''}${r.transcript?`<div class="insight"><strong>Sample transcript</strong><p>${esc(r.transcript)}</p></div>`:''}${r.suggestion?`<div class="suggestion"><strong>Suggested operator response (not sent)</strong><p>${esc(r.suggestion)}</p></div>`:''}${r.evidence?`<div class="suggestion"><strong>Review evidence</strong><p>${esc(r.evidence)}</p></div>`:''}${r.note?`<div class="insight"><strong>Latest outcome</strong><p>${esc(r.note)}</p></div>`:''}`;
  $('actions').innerHTML=config.actions.map(a=>`<button class="action-btn" data-action="${esc(a.key)}" data-id="${esc(r.id)}">${esc(a.label)} ↗</button>`).join('');
 }
 $('flow').innerHTML=config.steps.map((s,i)=>`<div class="flow-step"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(s)}</strong></div>`).join('');
 $('audit-list').innerHTML=audit.map(a=>`<tr><td>${esc(date(a.at))}</td><td>${esc(a.record)}</td><td>${esc(readable(a.action))}</td><td>${esc(a.message)}</td></tr>`).join('');
 $('about-features').innerHTML=config.features.map(x=>`<li>${esc(x)}</li>`).join('');$('disclaimer').textContent=config.outcome;
 document.querySelectorAll('.record').forEach(e=>e.onclick=()=>select(e.dataset.id));
 document.querySelectorAll('.action-btn').forEach(e=>e.onclick=()=>action(e.dataset.id,e.dataset.action));
}
for(const el of document.querySelectorAll('[data-view]'))el.onclick=()=>setView(el.dataset.view);
$('reset').onclick=reset;
load().catch(e=>toast(e.message,true));
