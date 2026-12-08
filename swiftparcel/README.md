# SwiftParcel Courier Booking & Tracking System

React frontend for the ITUE301 Set A examination. Task 2 connects the UI to the REST API and lazy-loads the agent panel. Backend implementation is added in later tasks.

## Tech stack

- React + Vite
- React Router
- Node.js + Express (later tasks)
- MongoDB + Mongoose (later tasks)

## Run the frontend

```bash
cd swiftparcel/frontend
npm install
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` (default `http://localhost:5000`).

Production build:

```bash
cd swiftparcel/frontend
npm test
npm run build
```

## Routes

| Path | Access |
| --- | --- |
| `/` | Login / register |
| `/book` | JWT required |
| `/my-parcels` | JWT required |
| `/agent` | JWT + role `agent`; other roles redirect to `/my-parcels` |

`AgentPanel` is loaded with `React.lazy` and `Suspense`.

## Bundle size: eager vs lazy AgentPanel

Recorded with `npm run build` in `swiftparcel/frontend`.

| Build | Main JS | Main JS gzip | AgentPanel chunk | JS chunks |
| --- | --- | --- | --- | --- |
| Task 1 baseline (eager) | 265.60 kB (`index-BA4FoWUM.js`) | 84.23 kB | none | 1 |
| Task 2 (React.lazy) | 271.76 kB (`index-BLBRUZ-8.js`) | 86.10 kB | 0.48 kB (`AgentPanel-BIcwlq2K.js`, gzip 0.29 kB) | 2 |

A separate `AgentPanel-*.js` chunk exists after lazy loading. The main bundle is larger than the Task 1 baseline because Task 2 added API client, booking, filtering, and auth requests; the agent panel itself is split out of the initial route graph.

Details: `frontend/BUNDLE_BASELINE.txt` and `frontend/BUNDLE_LAZY.txt`.

## Cache timings

Pending until Task 5 is implemented and measured (three MISS and three HIT samples).
