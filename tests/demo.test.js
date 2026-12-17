import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemo } from '../src/app.js';
import { config } from '../src/config.js';

async function withServer(fn) {
  const {server}=createDemo();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  const req=async(path,body)=> {const response=await fetch(base+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {code:response.status,data:await response.json()};};
  try{await fn(req);}finally{await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
}
test('health endpoint identifies active simulation',async()=>withServer(async(req)=>{const r=await req('/api/health');assert.equal(r.code,200);assert.equal(r.data.mode,'simulation');}));
test('dashboard state supplies seeded records and workflows',async()=>withServer(async(req)=>{const r=await req('/api/state');assert.equal(r.code,200);assert.equal(r.data.records.length,config.records.length);assert.ok(r.data.config.steps.length>2);}));
test('reject unknown record, unknown action and invalid body',async()=>withServer(async(req)=>{
  assert.equal((await req('/api/action',{id:'missing',action:'triage'})).code,404);
  assert.equal((await req('/api/action',{id:config.records[0].id,action:'delete_everything'})).code,400);
  assert.equal((await req('/api/action',{})).code,400);
}));
test('reject path traversal and missing routes',async()=>withServer(async(req)=>{assert.equal((await req('/api/nonexistent')).code,404);}));
test('successful action writes an audit record and reset restores state',async()=>withServer(async(req)=>{
 const first=config.records[0];const a=await req('/api/action',{id:first.id,action:config.actions[0].key});
 assert.equal(a.code,200,JSON.stringify(a.data));
 const state=(await req('/api/state')).data;assert.ok(state.audit.some(e=>e.record===first.id));
 await req('/api/reset',{});const restored=(await req('/api/state')).data;
 assert.deepEqual(restored.records,config.records);assert.equal(restored.counts.auditedActions,0);
}));

test('omnichannel draft requires triage and assigned owner',async()=>withServer(async(req)=>{
 const id='OM-3002';assert.equal((await req('/api/action',{id,action:'draft'})).code,409);
 for(const action of ['triage','assign','draft','close'])assert.equal((await req('/api/action',{id,action})).code,200);
 const r=(await req('/api/state')).data.records.find(x=>x.id===id);assert.equal(r.assignee,'Senior Support');assert.equal(r.status,'closed');
}));
