# Aura Ledger

A tiny single-page app for logging the little things you did today. Type in a
moment — "went to the gym," "doomscrolled for an hour," "helped a stranger" —
and Aura Ledger awards or docks **aura points** with a playful reaction, tallies
your running total into a glow tier, and keeps a daily streak. Everything is
saved in your browser, so it picks up where you left off.

*Aura* is Latin for a breeze or gleam of light — the faint radiant glow the app
is (very scientifically) measuring.

## How to run it

No build step and no dependencies. Just open the page:

```bash
# from this directory
open index.html          # macOS
# or: xdg-open index.html # Linux
# or just double-click index.html in your file browser
```

Type something you did into the box and press **Log it**. Add as many entries
as you like; use **Clear today** to wipe the current day's log.

## How to run the tests

The scoring logic and a page smoke test run under Node (no packages needed):

```bash
node test.js
```

## What "working correctly" looks like

- `node test.js` prints `All 12 tests passed.` and exits 0.
- Opening `index.html`, logging **"went to the gym"** shows **+200 aura** and a
  reaction; logging **"doomscrolled for an hour"** shows **-220 aura**. The big
  total at the top updates to the running sum and its tier label/emoji change as
  the total crosses thresholds.
- Reloading the page keeps today's entries, total, and streak (they're stored in
  `localStorage`). The first log on a new calendar day bumps the streak; a day
  with no logs resets it.

## Files

- `index.html` — the page
- `styles.css` — styling
- `aura.js` — scoring, tiers, and streak logic (shared by the app and tests)
- `app.js` — UI wiring and localStorage persistence
- `test.js` — automated tests
