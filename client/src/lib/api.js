const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  });
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    const error = new Error(payload?.message || `API request failed (${response.status})`);
    error.details = payload?.errors || {};
    throw error;
  }
  return payload.data;
}
export const api = {
  list: (signal) => request('/issues', { signal }),
  create: (body) => request('/issues', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/issues/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => request(`/issues/${id}`, { method: 'DELETE' }),
};
