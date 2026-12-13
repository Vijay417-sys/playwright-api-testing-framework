const http = require('node:http');

// A local training fixture. Every server gets an isolated, in-memory store.
function createWorkspace(store, input, { legacy = false } = {}) {
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  if (!name || name.length > 40) return [400, { error: 'invalid_name' }];
  // The legacy switch deliberately reproduces a case-sensitive duplicate check.
  const key = legacy ? name : name.toLowerCase();
  if (store.has(key)) return [409, { error: 'already_exists' }];
  const record = { id: store.size + 1, name };
  store.set(key, record);
  return [201, record];
}

function buildServer(options = {}) {
  const store = new Map();
  return http.createServer(async (req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (req.url !== '/workspaces') return reply(404, { error: 'not_found' });
    if (req.method === 'GET') return reply(200, [...store.values()]);
    if (req.method !== 'POST') return reply(405, { error: 'method_not_allowed' });
    const chunks = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > 4096) return reply(413, { error: 'payload_too_large' });
      chunks.push(part);
    }
    let data;
    try { data = JSON.parse(Buffer.concat(chunks).toString()); }
    catch { return reply(400, { error: 'invalid_json' }); }
    reply(...createWorkspace(store, data, options));
  });
}
module.exports = { buildServer, createWorkspace };
