# KrishiNetra Web — Leaf Doctor

Photograph a tomato, potato or pepper leaf and get an instant disease
diagnosis with treatment advice. Free, no sign-up.

## Stack

React 19 + Vite + Tailwind CSS v4. No backend code here — the page calls
the FastAPI backend on Render directly.

## Run locally

```bash
npm install
npm run dev
```

## Configure

The API URL defaults to the live Render backend
(`https://krishinetra-api.onrender.com`). Override it with an env var:

```bash
VITE_API_URL=http://localhost:8000 npm run dev
```

On Vercel, set `VITE_API_URL` as an environment variable if the backend
ever moves.

## Deploy

Vercel, free tier. Import the KrishiNetra repo and set:

- **Root Directory:** `web`
- **Framework:** Vite (auto-detected)
- **Build Command:** `npm run build` (default)
- **Output Directory:** `dist` (default)

No environment variables are needed for v1.

## How it works

- `src/lib/api.js` — `predict(file, lang)` posts the photo to
  `POST /predict?lang=en|hi` and returns the top-3 predictions.
- `src/lib/shareCard.js` — draws the downloadable result card (1080×1350
  PNG) on a canvas and builds the WhatsApp summary text.
- `src/lib/history.js` — recent scans in `localStorage`, with downscaled
  thumbnails.
- `src/lib/i18n.js` — English/Hindi UI strings and the 8 supported classes.

The model covers 8 conditions (tomato/potato/pepper × early blight, late
blight, healthy). Measured accuracy on 24 sample PlantVillage leaves: 92%
— early blight is sometimes confused with bacterial spot.
