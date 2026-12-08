export class UnauthorizedError extends Error {
  constructor(message = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export function getApiUrl() {
  return (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
}

export function readErrorMessage(payload) {
  if (!payload) return '';
  if (typeof payload === 'string') return payload;
  return (
    payload.message ||
    payload.error ||
    payload.errors?.[0]?.message ||
    payload.errors?.[0] ||
    ''
  );
}

export async function apiRequest(path, { method = 'GET', token, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${getApiUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let payload = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (response.status === 401) {
    throw new UnauthorizedError(readErrorMessage(payload) || 'Unauthorized');
  }

  if (!response.ok) {
    throw new Error(readErrorMessage(payload) || `Request failed (${response.status})`);
  }

  return payload;
}
