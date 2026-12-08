# SwiftParcel Courier Booking & Tracking System

React frontend for the ITUE301 Set A examination (Task 1). Backend, API integration, caching, and the full report are added in later tasks.

## Run the frontend

```bash
cd swiftparcel/frontend
npm install
npm run dev
```

Production build:

```bash
cd swiftparcel/frontend
npm run build
```

Open `/` to sign in. Use an email containing `agent` to access `/agent`. `/book` and `/my-parcels` require a local session token.

## Baseline bundle size (Task 1)

Recorded after `npm run build` in `swiftparcel/frontend`, before React.lazy:

| Asset | Size | gzip |
| --- | --- | --- |
| `dist/assets/index-BA4FoWUM.js` (main JS) | 265.60 kB | 84.23 kB |
| `dist/assets/index-DWlIkYhd.css` | 3.32 kB | 1.22 kB |

One JS chunk was produced. AgentPanel is not code-split yet. Details: `frontend/BUNDLE_BASELINE.txt`.
