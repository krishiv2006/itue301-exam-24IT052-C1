function idOf(value) {
  if (!value) return value;
  if (typeof value === 'string') return value;
  if (value._id) return value._id.toString();
  if (value.id) return String(value.id);
  return String(value);
}

export function serializeHub(hub) {
  if (!hub) return hub;
  const obj = typeof hub.toObject === 'function' ? hub.toObject() : { ...hub };
  const id = idOf(obj);
  return {
    _id: id,
    id,
    name: obj.name,
    city: obj.city,
    pincode: obj.pincode,
    isOperational: obj.isOperational,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

export function serializeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  const id = idOf(obj);
  return {
    id,
    _id: id,
    name: obj.name,
    email: obj.email,
    phone: obj.phone || '',
    role: obj.role,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

export function serializeParcel(parcel) {
  if (!parcel) return parcel;
  const obj = typeof parcel.toObject === 'function' ? parcel.toObject() : { ...parcel };
  const id = idOf(obj);
  const origin = obj.originHubId;
  const originPopulated = origin && typeof origin === 'object' && origin.name;

  return {
    _id: id,
    id,
    trackingId: obj.trackingId,
    customerId: idOf(obj.customerId),
    originHubId: originPopulated
      ? {
          _id: idOf(origin),
          id: idOf(origin),
          name: origin.name,
          city: origin.city,
        }
      : idOf(origin),
    destinationCity: obj.destinationCity,
    weightKg: obj.weightKg,
    serviceType: obj.serviceType,
    charge: obj.charge,
    status: obj.status,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}
