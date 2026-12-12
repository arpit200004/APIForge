const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
const PATH = /^\/(?:[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*)?$/;
const ID = /^[a-f0-9]{24}$/i;
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function validateMock(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(400, 'Expected a JSON object.');
  const { title, method, path, response, statusCode = 200, delay = 0 } = input;
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 80) throw new HttpError(400, 'Name must contain 1–80 characters.');
  if (!METHODS.includes(method)) throw new HttpError(400, 'Unsupported HTTP method.');
  if (typeof path !== 'string' || path.length > 120 || !PATH.test(path)) throw new HttpError(400, 'Use a path like /users or /users/123 (no query or placeholders).');
  if (!Number.isInteger(statusCode) || statusCode < 200 || statusCode > 599) throw new HttpError(400, 'Status must be an integer from 200 to 599.');
  if (!Number.isInteger(delay) || delay < 0 || delay > 5000) throw new HttpError(400, 'Delay must be an integer from 0 to 5000 ms.');
  if (!Object.hasOwn(input, 'response') || response === undefined) throw new HttpError(400, 'A valid JSON response is required.');
  const serialized = JSON.stringify(response);
  if (!serialized || Buffer.byteLength(serialized) > 100000) throw new HttpError(400, 'JSON response must be under 100 KB.');
  return { title: title.trim(), method, path, response, statusCode, delay };
}
function requireId(id) { if (!ID.test(id)) throw new HttpError(400, 'Invalid endpoint ID.'); return id; }
function mockUrl(id, path) { return `/mock/${id}${path === '/' ? '' : path}`; }
function parseMockPath(path) {
  const match = /^\/([a-f0-9]{24})(\/.*)?$/i.exec(path);
  if (!match) throw new HttpError(404, 'Mock endpoint not found.');
  return { id: match[1], path: match[2] || '/' };
}
function hasBody(status) { return ![204, 205, 304].includes(status); }
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
module.exports = { METHODS, HttpError, validateMock, requireId, mockUrl, parseMockPath, hasBody, sleep };
