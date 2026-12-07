const test = require('node:test');
const assert = require('node:assert');

const BASE = 'http://127.0.0.1:3000';

async function login(username, password) {
  const r = await fetch(`${BASE}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return (await r.json()).token;
}

const get = (path, token) =>
  fetch(`${BASE}${path}`, token ? { headers: { Authorization: `Bearer ${token}` } } : {});

test('Alice reads her own order (200)', async () => {
  const token = await login('alice', 'alice123');
  const r = await get('/api/orders/101', token);
  assert.strictEqual(r.status, 200);
});

test("Alice cannot read Bob's orders (404)", async () => {
  const token = await login('alice', 'alice123');
  for (const id of [102, 104]) {
    const r = await get(`/api/orders/${id}`, token);
    assert.strictEqual(r.status, 404);
  }
});

test('Anonymous request is rejected (401)', async () => {
  const r = await get('/api/orders/101');
  assert.strictEqual(r.status, 401);
});
