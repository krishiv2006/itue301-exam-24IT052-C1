import NodeCache from 'node-cache';

export const HUBS_CACHE_KEY = 'hubs:all';
export const hubCache = new NodeCache({ stdTTL: 60, checkperiod: 0 });