import { randomUUID } from 'node:crypto';

const state = {
  users: [],
  hubs: [],
  parcels: [],
};

function now() {
  return new Date().toISOString();
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export const store = {
  reset() {
    state.users = [];
    state.hubs = [];
    state.parcels = [];
    seedHubs();
  },

  createUser({ name, email, passwordHash, phone = '', role = 'customer' }) {
    const timestamp = now();
    const user = {
      id: randomUUID(),
      name,
      email: String(email).toLowerCase(),
      passwordHash,
      phone,
      role,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    state.users.push(user);
    return clone(user);
  },

  findUserByEmail(email) {
    const found = state.users.find((user) => user.email === String(email).toLowerCase());
    return found ? clone(found) : null;
  },

  findUserById(id) {
    const found = state.users.find((user) => user.id === id);
    return found ? clone(found) : null;
  },

  listHubs() {
    return clone(state.hubs);
  },

  findHubById(id) {
    const found = state.hubs.find((hub) => hub.id === id);
    return found ? clone(found) : null;
  },

  updateHub(id, updates) {
    const hub = state.hubs.find((item) => item.id === id);
    if (!hub) return null;
    Object.assign(hub, updates, { updatedAt: now() });
    return clone(hub);
  },

  createParcel(parcel) {
    const timestamp = now();
    const record = {
      id: randomUUID(),
      ...parcel,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    record._id = record.id;
    state.parcels.push(record);
    return clone(record);
  },

  findParcelById(id) {
    const found = state.parcels.find(
      (parcel) => parcel.id === id || parcel._id === id || parcel.trackingId === id
    );
    return found ? clone(found) : null;
  },

  updateParcel(id, updates) {
    const parcel = state.parcels.find(
      (item) => item.id === id || item._id === id || item.trackingId === id
    );
    if (!parcel) return null;
    Object.assign(parcel, updates, { updatedAt: now() });
    return clone(parcel);
  },

  listParcelsByCustomer(customerId) {
    return clone(
      state.parcels
        .filter((parcel) => parcel.customerId === customerId)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    );
  },
};

function seedHubs() {
  const timestamp = now();
  state.hubs = [
    {
      id: 'hub-mumbai',
      _id: 'hub-mumbai',
      name: 'Mumbai Hub',
      city: 'Mumbai',
      pincode: '400001',
      isOperational: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'hub-pune',
      _id: 'hub-pune',
      name: 'Pune Hub',
      city: 'Pune',
      pincode: '411001',
      isOperational: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'hub-nashik',
      _id: 'hub-nashik',
      name: 'Nashik Hub',
      city: 'Nashik',
      pincode: '422001',
      isOperational: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];
}

seedHubs();
