# Myanmar 2D 3D Result App

A mobile-first web app that mirrors the Myanmar 2D / 3D lottery result UI from the reference design and adds every reasonable feature on top. Built with **Vite** + vanilla JavaScript.

## Features

- **Home** – Big "today's number", two session result cards (12:00 PM & 4:30 PM) with Set / Value / 2D, and Modern / Internet pre-result cards.
- **Live** – Pulsing live banner with a real-time countdown to the next draw.
- **History** – Filterable list by date and session.
- **Search** – Quick search across past 2D numbers.
- **Statistics / Chart** – Hot / cold frequency grid for 00–99, plus totals.
- **3D** – Latest 3D draw, next draw date, and full 3D history.
- **Calendar** – Month view with results per day and holiday highlighting.
- **Community Chat** – Local mock chat thread (stored in `localStorage`).
- **Notifications** – Recent push-style activity feed.
- **Settings** – Dark mode, push notifications, sound, language toggle (EN / မြန်မာ), cache controls.
- **About / Share / Copy** – Native share sheet, copy latest result.
- **PWA** – `manifest.json` so it installs as a standalone app.

## Getting started

```bash
npm install
npm run dev      # start dev server at http://localhost:5173
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Project layout

```
.
├── index.html            # Vite entry HTML
├── vite.config.js        # Vite configuration
├── package.json
├── public/
│   └── manifest.json     # PWA manifest, served at /manifest.json
└── src/
    ├── main.js           # bootstraps the app, imports CSS
    ├── app.js            # router + page renderers
    ├── data.js           # mock data (replace with API calls)
    └── styles.css        # all styling, light + dark theme
```

## Hooking up a real API

Replace `MM_DATA` in `src/data.js` with `fetch()` calls to your backend. All renderers in `src/app.js` read from `MM_DATA`, so a single change point swaps mock for real data.
