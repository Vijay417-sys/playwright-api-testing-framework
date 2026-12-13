const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createWorkspace } = require('../api');

test('U1 | store uses the lowercase key but preserves display case', () => {
  const writes = [];
  const store = { size: 0, has: () => false, set: (...args) => writes.push(args) };
  assert.deepEqual(createWorkspace(store, {name:'  Atlas '}), [201, {id:1,name:'Atlas'}]);
  assert.deepEqual(writes, [['atlas', {id:1,name:'Atlas'}]]);
});
test('U2 | invalid names are rejected before accessing storage', () => {
  for (const name of ['   ', null, 12, 'x'.repeat(41)]) {
    assert.deepEqual(createWorkspace(null,{name}), [400,{error:'invalid_name'}]);
  }
});
test('U3 | an existing key is never overwritten', () => {
  const store = { has: key => key === 'atlas', set: () => assert.fail('unexpected write') };
  assert.equal(createWorkspace(store,{name:'ATLAS'})[0],409);
});
