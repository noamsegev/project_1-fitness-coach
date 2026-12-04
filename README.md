# Coach: a personal fitness coach app

A free, home-screen web app for one person. It shows readiness, today's training, a Sunday to Saturday plan,
check-ins with a body map, progress toward goals, and a team of AI specialists.

**Stage 1** (this repository): a web app hosted free on GitHub Pages. Open it in Safari on iPhone, tap
Share, then "Add to Home Screen", and it opens full screen like a normal app.
**Stage 2** (later): a native iPhone app with a home-screen widget.

## What's in here

| File | What it does |
| --- | --- |
| `index.html` | The whole app: screens, styles and logic in one file. |
| `manifest.webmanifest` | Tells the phone the app's name, icon and that it opens full screen. |
| `sw.js` | Service worker: keeps a copy of the app so it opens fast and works offline. |
| `assets/` | The body diagram for check-ins, and the app icons. |

## Privacy

The code is public, but personal data and keys (Garmin, Google, AI) are never stored here.
They stay on the phone, in the browser's own storage.

## Status

Step 1 of 7: the app skeleton with sample data. Real data arrives step by step: check-ins, Garmin, goals and plan,
Google Calendar, the AI team, and progress charts.
