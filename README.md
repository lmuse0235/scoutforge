# ScoutForge — VALORANT Scouting Analytics

**Cloud9 x JetBrains: Sky's The Limit** · Category: VALORANT scouting · Deadline 2027-01-13 03:00 Taipei

Scouts drown in raw stat lines. ScoutForge turns player match aggregates into
decisions: a percentile-based 0–100 rating with sample-size shrinkage, role-fit
scoring for all five roles, team power summaries, head-to-head comparison
charts, and a one-click Markdown scouting report a coach can paste into a
recruitment doc.

## What it does
- **Power rankings** — 9 metrics (ACS, KDA, KAST, ADR, HS%, clutch, entry,
  utility, consistency) converted to league percentiles and weighted into one
  rating; players with few maps are shrunk toward the league average so a
  3-map wonder cannot top the board.
- **Role fit** — every player scored as Duelist / Initiator / Controller /
  Sentinel / Flex from the metrics that actually define each role.
- **Compare** — pick any two players: percentile bar chart + per-metric winner.
- **Scouting report** — strengths, watch-outs, sample-size caution and a
  sign/monitor/pass verdict, downloadable as Markdown.
- **Bring your own data** — import a CSV with the same columns; no API keys,
  no scraping, works fully offline. The bundled dataset is synthetic sample
  data with fictional players/teams.

## Built with JetBrains
Developed as an **IntelliJ IDEA** project (`.idea/` run configuration included):
the pure analysis engine (`src/engine.js`) is edited and unit-tested inside
IntelliJ's Node.js test runner, with inspections catching unused imports and
type slips before commit. Open the folder in IntelliJ IDEA (or WebStorm),
run the **Tests** configuration, and serve `index.html` with the built-in
preview / any static server.

## Run
```bash
npm test          # 9 engine tests
npx serve .       # then open the printed URL
```

## Design notes
The engine is pure functions with zero dependencies, so the same code runs in
the browser and under `node --test`. Percentiles (not raw values) make metrics
comparable across roles; weights are explicit constants a coaching staff can
tune. Confidence shrinkage `min(1, maps/40)` is the guardrail against
small-sample hype — the most common scouting analytics failure.
