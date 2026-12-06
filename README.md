# Coach: a personal fitness coach app

A free, home-screen web app for one person. It shows readiness, today's training, a Sunday to Saturday plan,
check-ins with a body map, progress toward goals, and a team of AI specialists.

Three tabs, each answering one question:
- **Today**, "what do I do today?": readiness, today's session and a "Something hurts? Report it" button in one card, then the week and Ask your coach.
- **Plan**, "what's coming?": the week day by day, with load safety, life mode and phases behind small buttons.
- **Progress**, "am I getting better?": goals, this week at a glance, and every chart grouped by topic one tap deeper.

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

## How the plan works

A simple rule-based planner in `index.html` ("The plan"), no AI, so the same inputs always give the same plan.

- **Phases** count back from the race date: Base, Build (9 weeks out), Peak (3 weeks out), Race week.
- **Volume**: your average weekly running over the last 3 weeks (from Garmin) plus at most 10%.
  Every 4th week is easier (80%), and the last two weeks taper.
- **Week shape**: long run on Saturday (or the nearest free day), one quality session in Build and Peak with a
  day's gap from the long run, easy runs spread out, strength if you have a strength goal.
- **Today** is adjusted by readiness: amber makes it shorter and easy, red makes it mobility only.
- **No two hard days in a row**, checked against what you really did: if yesterday's workout was hard
  (Garmin's training effect, or 20%+ of it in heart-rate zones 4 and 5), today's intervals or tempo become an easy run.

## Garmin-based checks

These only ever ease training, never add to it. The ramp guard above stays in charge of volume.

- **Readiness light** uses HRV, sleep, Body Battery and resting HR. "Your normal" resting HR is the
  7 days before today, from the 4 weeks of history the Shortcut loads.
- **Load balance**: training load in the last 7 days vs your weekly average over 4 weeks, all sports.
  Above 1.5 turns readiness amber.
- **Cadence check**: if your latest run's cadence is 5%+ below your normal for that kind of run, readiness
  turns amber (a drop often means tiredness or protecting a sore spot).
- **Easy runs that weren't easy** are flagged on Progress, with the time in each heart-rate zone.
- **Race predictions** come from your VO2 max (Daniels' formula).
- **Life modes** on the Plan tab (the "Normal week" button: busy, travel, sick) reshape the days until the end date.

## Privacy

The code is public, but personal data and keys (Garmin, Google, AI) are never stored here.
They stay on the phone, in the browser's own storage (`localStorage`, key `coach.v1`).
Settings > Backup saves everything as one file you can keep in Files, and restores it later.

## Status

Step 4 of 7: a real weekly plan (Sunday to Saturday) built from your main goal, training days and Garmin history,
with the ramp guard and readiness adjustments, plus 4 weeks of Garmin history, heart-rate zones, training load,
running cadence and VO2 max. Garmin arrives through a morning Shortcut:
see [docs/garmin-shortcut.md](docs/garmin-shortcut.md).
Next: Google Calendar (session times), the AI team, and progress charts.
