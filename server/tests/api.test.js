const assert = require('node:assert/strict');
const http = require('node:http');
const { test, before, after } = require('node:test');
const app = require('../app');

let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

const request = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await res.json();
  return { res, body };
};

test('health endpoint returns the standardized success shape', async () => {
  const { res, body } = await request('/api/pingServer');

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.message, 'Server is healthy');
  assert.ok(body.data.environment);
});

test('company login validates required walletAddress', async () => {
  const { res, body } = await request('/api/users/login', {
    method: 'POST',
    body: JSON.stringify({}),
  });

  assert.equal(res.status, 400);
  assert.equal(body.success, false);
  assert.match(body.message, /walletAddress/);
});

test('question creation validates required payload fields', async () => {
  const { res, body } = await request('/api/questions', {
    method: 'POST',
    body: JSON.stringify({ productName: 'Sample product' }),
  });

  assert.equal(res.status, 400);
  assert.equal(body.success, false);
  assert.match(body.message, /Missing required/);
});
