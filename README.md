# website-1 · Pitchside

Football fixtures & live stream UI built with **React + Vite + Tailwind**.

## Project layout

```
website-1/
├── web1/                 ← actual Vite app (run everything from here)
│   ├── package.json
│   ├── vite.config.ts
│   ├── src/
│   └── public/
├── src/                  ← mirror of web1/src (legacy copy)
├── public/               ← mirror of web1/public
└── package.json          ← convenience scripts that delegate to web1/
```

**Use `web1/` as the source of truth** for development and builds.

## Quick start

```bash
cd web1
npm install
npm run dev
```

Or from the repo root:

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build (single-file via vite-plugin-singlefile) |
| `npm run preview` | Preview the production build |

## Features

- Live football schedule from Sportsbite API with fallback fixtures
- Match centre modal with multi-server stream player
- Saved fixtures (localStorage)
- Competition filters, search, and schedule views
- Auto-refresh every 5 minutes + refresh on tab focus

## API

Schedule is fetched from:

```
https://sportsbite.org/api/schedule?sport=football&limit=50
```

If the feed is unavailable, the app falls back to embedded sample fixtures and shows a banner with a retry button.
