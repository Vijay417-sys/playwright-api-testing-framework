const { test } = require('node:test');
const assert = require('node:assert/strict');
const { request } = require('playwright');
const { buildServer } = require('../api');
const { once } = require('node:events');

function scenario(title, check) {
  test(title, {timeout:15000}, async t => {
    const server = buildServer({legacy:process.env.DEMO_LEGACY === '1'});
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    let http;
    t.after(async () => {
      await http?.dispose();
      await new Promise(resolve => server.close(resolve));
    });
    http = await request.newContext({
      baseURL:'http://127.0.0.1:'+server.address().port, timeout:5000
    });
    const post = name => http.post('/workspaces',{data:{name}});
    const list = async () => {
      const result = await http.get('/workspaces');
      assert.equal(result.status(),200);
      return result.json();
    };
    await check({http,post,list});
  });
}
scenario('A1 | create and retrieve a workspace', async ({post,list}) => {
  assert.deepEqual(await list(),[]);
  const result = await post('  Atlas  ');
  assert.equal(result.status(),201);
  assert.deepEqual(await result.json(),{id:1,name:'Atlas'});
  assert.deepEqual(await list(),[{id:1,name:'Atlas'}]);
});
scenario('A2 | blank input leaves the list empty', async ({post,list}) => {
  assert.equal((await post('    ')).status(),400);
  assert.deepEqual(await list(),[]);
});
scenario('A3 | exact duplicate returns a conflict', async ({post,list}) => {
  await post('Atlas');
  assert.equal((await post('Atlas')).status(),409);
  assert.equal((await list()).length,1);
});
scenario('A4 | case-only duplicate cannot split a workspace', async ({post,list}) => {
  const first = await post('Atlas');
  const second = await post('ATLAS');
  const rows = await list();
  console.log('A4 evidence',JSON.stringify({first:first.status(),second:second.status(),rows}));
  assert.equal(first.status(),201);
  assert.equal(second.status(),409);
  assert.deepEqual(await second.json(),{error:'already_exists'});
  assert.deepEqual(rows,[{id:1,name:'Atlas'}]);
});
scenario('A5 | 40 characters accepted and 41 rejected', async ({post,list}) => {
  assert.equal((await post('x'.repeat(40))).status(),201);
  assert.equal((await post('x'.repeat(41))).status(),400);
  assert.equal((await list()).length,1);
});
scenario('A6 | malformed JSON returns an actionable error', async ({http,list}) => {
  const result = await http.post('/workspaces',{data:Buffer.from('{'),headers:{'Content-Type':'application/json'}});
  assert.equal(result.status(),400);
  assert.deepEqual(await result.json(),{error:'invalid_json'});
  assert.deepEqual(await list(),[]);
});
