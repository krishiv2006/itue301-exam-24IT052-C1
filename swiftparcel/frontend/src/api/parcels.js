import { apiRequest } from './http';
import { normalizeParcel, unwrapList, unwrapParcel } from './normalize';

export async function fetchMyParcels(token) {
  const payload = await apiRequest('/api/v1/parcels/my', { token });
  return unwrapList(payload).map(normalizeParcel).filter(Boolean);
}

export async function bookParcel(token, body) {
  const payload = await apiRequest('/api/v1/parcels', {
    method: 'POST',
    token,
    body,
  });
  return normalizeParcel(unwrapParcel(payload));
}

export async function cancelParcel(token, id) {
  const payload = await apiRequest(`/api/v1/parcels/${id}/cancel`, {
    method: 'PATCH',
    token,
  });
  return normalizeParcel(unwrapParcel(payload));
}
