export async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status}).`);
  if (data === null && response.status !== 204) throw new Error('Unexpected response from backend.');
  return data;
}
export const mockPath = m => `/mock/${m._id}${m.path === '/' ? '' : m.path}`;
