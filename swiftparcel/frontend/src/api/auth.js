import { apiRequest } from './http';
import { normalizeAuth } from './normalize';

export async function loginRequest(email, password) {
  const payload = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return normalizeAuth(payload);
}

export async function registerRequest(body) {
  const payload = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body,
  });
  return normalizeAuth(payload);
}
