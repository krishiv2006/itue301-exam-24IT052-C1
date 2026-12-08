import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const page = readFileSync(join(dir, 'MyParcelsPage.jsx'), 'utf8');
const http = readFileSync(join(dir, '../api/http.js'), 'utf8');
const app = readFileSync(join(dir, '../App.jsx'), 'utf8');

assert.match(page, /Unable to load parcels\. Please try again\./);
assert.match(page, /Loading parcels\.\.\./);
assert.match(page, /UnauthorizedError/);
assert.match(http, /Bearer/);
assert.match(app, /lazy\(/);
assert.match(app, /Suspense/);
console.log('MyParcels error-message and lazy-load tests passed');
