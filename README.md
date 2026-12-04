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

## Safety rules

Built into the app (`index.html`, "Safety rules"). No setting can turn them off and the AI can't overrule them.

1. Chest pain: stop training now; call 101 if it is severe.
2. Pain 7+ out of 10, or sharp and worse when running: no running today.
3. The same spot hurts on 3 of the last 7 days: rest it and see a physio.
4. Three or more painful spots on one day: rest day.
5. Pain 4 to 6, sharp, or worse when running: the plan is eased.
6. A spot is 2 points worse than last time: the plan is eased.

## Privacy

The code is public, but personal data and keys (Garmin, Google, AI) are never stored here.
They stay on the phone, in the browser's own storage (`localStorage`, key `coach.v1`).
Settings > Backup saves everything as one file you can keep in Files, and restores it later.

## Status

Step 3 of 7: Garmin data (sleep, HRV, Body Battery, resting HR, activities) drives the readiness light on Today.
It arrives through a morning Shortcut: see [docs/garmin-shortcut.md](docs/garmin-shortcut.md).
Next: goals and plan, Google Calendar, the AI team, and progress charts.
