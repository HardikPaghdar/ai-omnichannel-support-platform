import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';

const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const deepcopy = value => structuredClone(value);
const now = () => new Date().toISOString();

export function createDemo() {
  let records = deepcopy(config.records);
  let audit = [{ id: 1, at: now(), actor: 'Demo system', record: '—', action: 'seed', message: 'Loaded synthetic demonstration data.' }];
  const find = id => records.find(r => r.id === id);
  const counts = () => {
    const statuses = Object.fromEntries([...new Set(records.map(r => r.status))].map(s => [s, records.filter(r => r.status === s).length]));
    return { total: records.length, statuses, auditedActions: audit.length - 1 };
  };
  const send = (res, status, data) => {
    const body = JSON.stringify(data);
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': 'same-origin' });
    res.end(body);
  };
  async function readBody(req) {
    let value = '';
    for await (const chunk of req) {
      value += chunk;
      if (value.length > 16_384) throw Object.assign(new Error('Request too large'), {statusCode:413});
    }
    try { return JSON.parse(value || '{}'); } catch { throw Object.assign(new Error('Invalid JSON'), {statusCode:400}); }
  }
  function act(id, action) {
    const record = find(id);
    if (!record) throw Object.assign(new Error('Record not found'), {statusCode:404});
    if (!config.actions.some(a => a.key === action)) throw Object.assign(new Error('Unknown action'), {statusCode:400});
    // Actions mutate only the target record and a small scenario-specific in-memory context.
    const before = deepcopy(record);
    const context = { records, before };
    let message;
    try { message = config.apply(record, action, context); }
    catch (err) { Object.assign(record, before); throw Object.assign(err, {statusCode:409}); }
    audit.unshift({ id: audit.length + 1, at: now(), actor:'Demo operator', record:id, action, message });
    return { record, message, audit: audit[0] };
  }
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { status:'ok', project:config.slug, mode:'simulation' });
      if (req.method === 'GET' && url.pathname === '/api/state') return send(res, 200, { config: { ...config, records:undefined, apply:undefined }, records, counts:counts(), audit:audit.slice(0,30) });
      if (req.method === 'POST' && url.pathname === '/api/reset') {
        records = deepcopy(config.records); audit = [{ id:1, at:now(), actor:'Demo system', record:'—', action:'reset', message:'Demo state reset to sample data.' }];
        return send(res, 200, { message:'Demo reset', counts:counts() });
      }
      if (req.method === 'POST' && url.pathname === '/api/action') {
        const body = await readBody(req);
        if (typeof body.id !== 'string' || typeof body.action !== 'string') return send(res, 400, { error:'id and action are required' });
        return send(res, 200, act(body.id, body.action));
      }
      if (req.method !== 'GET') return send(res, 405, {error:'Method not allowed'});
      const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      if (!['index.html','styles.css','app.js'].includes(file)) return send(res, 404, {error:'Not found'});
      const types = {'index.html':'text/html; charset=utf-8','styles.css':'text/css; charset=utf-8','app.js':'text/javascript; charset=utf-8'};
      const body = await fs.readFile(path.join(directory,file));
      res.writeHead(200, {'Content-Type':types[file], 'Cache-Control':'no-store'}); res.end(body);
    } catch (err) { send(res, err.statusCode || 500, {error:err.message || 'Unexpected error'}); }
  });
  return { server, getState:() => ({records:deepcopy(records),audit:deepcopy(audit)}), apply:act };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {server}=createDemo(); const port=Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => console.log(`${config.title} listening on http://localhost:${port}`));
}
