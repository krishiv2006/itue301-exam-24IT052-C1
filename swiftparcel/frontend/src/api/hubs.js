import { apiRequest } from './http';
import { unwrapList } from './normalize';

export async function fetchHubs(token) {
  const payload = await apiRequest('/api/v1/hubs', { token });
  return unwrapList(payload);
}
