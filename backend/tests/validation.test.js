const test = require('node:test');
const assert = require('node:assert/strict');
const { validateMock, parseMockPath, mockUrl, hasBody, requireId, HttpError } = require('../src/services/validation');
const sample = { title: ' Users ', method: 'GET', path: '/users', response: [{ id: 1 }], statusCode: 200, delay: 100 };

test('accepts valid mock and trims name', () => assert.deepEqual(validateMock(sample), { ...sample, title: 'Users' }));
test('supports JSON null and primitive responses', () => { for (const response of [null, true, 12, 'hello']) assert.equal(validateMock({ ...sample, response }).response, response); });
test('rejects invalid input', () => { for (const patch of [{ title: '' }, { method: 'TRACE' }, { path: '/users/:id' }, { statusCode: 999 }, { statusCode: 200.5 }, { delay: -1 }, { delay: 5001 }, { response: undefined }, { response: 'x'.repeat(100001) }]) assert.throws(() => validateMock({ ...sample, ...patch }), { status: 400 }); });
test('generated URL round trips, including root', () => { const id = '0123456789abcdef01234567'; for (const path of ['/', '/users/123']) assert.deepEqual(parseMockPath(mockUrl(id, path).slice(5)), { id, path }); });
test('invalid IDs and paths rejected', () => { assert.throws(() => requireId('bad')); assert.throws(() => parseMockPath('/bad')); });
test('HTTP body restrictions', () => { for (const status of [204,205,304]) assert.equal(hasBody(status), false); assert.equal(hasBody(200), true); });
test('rejects path traversal attempts with HttpError 400', () => {
  const traversalPaths = ['/../etc/passwd', '/users/../admin', '/..', '/users/..%2fadmin', '/%2e%2e/secret', '/users/../../secret', '/.', '/users/.', '/users//../admin'];
  for (const path of traversalPaths) {
    assert.throws(() => validateMock({ ...sample, path }), (err) => err instanceof HttpError && err.status === 400);
  }
});
test('mockUrl/parseMockPath round-trip does not legitimise traversal', () => {
  const id = '0123456789abcdef01234567';
  for (const path of ['/../etc/passwd', '/users/../admin', '/..', '/users/..%2fadmin', '/%2e%2e/secret', '/users/../../secret', '/.', '/users/.', '/users//../admin']) {
    const parsed = parseMockPath(mockUrl(id, path).slice(5));
    assert.equal(parsed.id, id);
    assert.throws(() => validateMock({ ...sample, path: parsed.path }), { status: 400 });
    assert.throws(() => parseMockPath(path), { status: 404 });
  }
});
test('accepts 205 and 304 as valid status codes', () => {
  for (const statusCode of [205, 304]) assert.equal(validateMock({ ...sample, statusCode }).statusCode, statusCode);
});
test('rejects invalid status codes with HttpError 400', () => {
  for (const statusCode of [199, 600, 999, 0, -1, 200.5, '200', null, NaN]) {
    assert.throws(() => validateMock({ ...sample, statusCode }), (err) => err instanceof HttpError && err.status === 400);
  }
});
test('accepts boundary status codes 200 and 599', () => {
  for (const statusCode of [200, 599]) assert.equal(validateMock({ ...sample, statusCode }).statusCode, statusCode);
});
