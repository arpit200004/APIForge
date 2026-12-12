const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const serveMock = require('../src/services/mockService');
const id = '0123456789abcdef01234567';
function fixture(patch = {}) {
  const mock = { _id: id, title: 'Users', method: 'GET', path: '/users', response: [{ id: 1 }], statusCode: 200, delay: 25, ...patch };
  const logs = [];
  const Model = { findById: key => ({ lean: async () => key === id ? mock : null }) };
  const Log = { create: async value => { logs.push(value); } };
  const res = Object.assign(new EventEmitter(), {
    headers: {}, set(k,v) { this.headers[k]=v; return this; }, status(n) { this.code=n; return this; },
    json(v) { this.body=v; this.emit('finish'); return this; }, end() { this.emit('finish'); return this; }
  });
  return { handler: serveMock(Model, Log), res, logs, req: { path: `/${id}/users`, method: 'GET' } };
}
test('mock serves configured JSON, delay and log', async () => {
  const { handler, res, logs, req } = fixture();
  const start = performance.now();
  await handler(req,res);
  assert.ok(performance.now()-start >= 20);
  assert.equal(res.code,200); assert.deepEqual(res.body,[{id:1}]);
  assert.equal(logs.length,1); assert.equal(logs[0].statusCode,200);
});
test('mock returns custom error status as configured', async () => {
  const { handler,res,req } = fixture({statusCode:503,response:{message:'maintenance'},delay:0});
  await handler(req,res); assert.equal(res.code,503); assert.deepEqual(res.body,{message:'maintenance'});
});
test('mock rejects wrong method and path', async () => {
  const { handler,res,req } = fixture();
  await assert.rejects(handler({...req,method:'POST'},res),{status:405}); assert.equal(res.headers.Allow,'GET');
  await assert.rejects(handler({...req,path:`/${id}/wrong`},res),{status:404});
});
test('mock omits body for 204', async () => {
  const { handler,res,req } = fixture({statusCode:204,delay:0});
  await handler(req,res); assert.equal(res.code,204); assert.equal(res.body,undefined);
});
for (const statusCode of [205, 304]) {
  test(`mock omits body for ${statusCode} but still logs`, async () => {
    const { handler, res, logs, req } = fixture({ statusCode, delay: 0 });
    let jsonCalls = 0;
    const json = res.json.bind(res);
    res.json = (value) => { jsonCalls++; return json(value); };
    await handler(req, res);
    assert.equal(res.code, statusCode);
    assert.equal(res.body, undefined);
    assert.equal(jsonCalls, 0);
    assert.equal(logs.length, 1);
    assert.equal(logs[0].endpointId, id);
    assert.equal(logs[0].method, 'GET');
    assert.equal(logs[0].path, '/users');
    assert.equal(logs[0].statusCode, statusCode);
    assert.equal(typeof logs[0].durationMs, 'number');
    assert.ok(logs[0].durationMs >= 0);
  });
}
test('mock serves successful POST with 201 and logs request', async () => {
  const { handler, res, logs, req } = fixture({ method: 'POST', statusCode: 201, response: { id: 2, created: true }, delay: 0 });
  await handler({ ...req, method: 'POST' }, res);
  assert.equal(res.code, 201);
  assert.deepEqual(res.body, { id: 2, created: true });
  assert.equal(logs.length, 1);
  assert.equal(logs[0].endpointId, id);
  assert.equal(logs[0].title, 'Users');
  assert.equal(logs[0].method, 'POST');
  assert.equal(logs[0].path, '/users');
  assert.equal(logs[0].statusCode, 201);
  assert.equal(typeof logs[0].durationMs, 'number');
  assert.ok(logs[0].durationMs >= 0);
});
test('mock rejects POST to GET-only mock with 405 and does not log', async () => {
  const { handler, res, logs, req } = fixture();
  await assert.rejects(handler({ ...req, method: 'POST' }, res), { status: 405 });
  assert.equal(res.headers.Allow, 'GET');
  assert.equal(logs.length, 0);
  assert.equal(res.code, undefined);
  assert.equal(res.body, undefined);
});
test('mock returns 404 for traversal-ish paths that do not match mock.path exactly', async () => {
  const { handler, res, logs, req } = fixture({ delay: 0 });
  for (const path of ['/../etc/passwd', '/users/../admin', '/..', '/users/..%2fadmin', '/%2e%2e/secret', '/users/../../secret', '/.', '/users/.', '/users//../admin']) {
    await assert.rejects(handler({ ...req, path: `/${id}${path}` }, res), { status: 404 });
  }
  await assert.rejects(handler({ ...req, path: '/../etc/passwd' }, res), { status: 404 });
  await assert.rejects(handler({ ...req, path: '/users/../admin' }, res), { status: 404 });
  assert.equal(logs.length, 0);
});
