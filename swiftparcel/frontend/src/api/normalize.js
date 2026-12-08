export function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.parcels)) return payload.parcels;
  if (Array.isArray(payload?.data?.parcels)) return payload.data.parcels;
  return [];
}

export function unwrapParcel(payload) {
  if (!payload || typeof payload !== 'object') return payload;
  if (payload.parcel && typeof payload.parcel === 'object') return payload.parcel;
  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return payload.data.parcel || payload.data;
  }
  return payload;
}

export function normalizeParcel(raw) {
  if (!raw) return null;
  const parcel = unwrapParcel(raw);
  return {
    id: parcel._id || parcel.id || parcel.trackingId,
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    weightKg: parcel.weightKg,
    serviceType: parcel.serviceType,
    status: parcel.status,
    charge: parcel.charge,
  };
}

export function normalizeAuth(payload) {
  const source = payload?.data || payload || {};
  const user = source.customer || source.user || source;
  const token = source.token || payload?.token;
  return {
    token,
    role: user.role || source.role,
    customer: {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role || source.role,
    },
  };
}
