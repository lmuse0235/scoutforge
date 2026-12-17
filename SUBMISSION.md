# Devpost Submission Draft — ScoutForge

**Hackathon:** Cloud9 x JetBrains: Sky's The Limit
**Category:** Category 1 (VAL/GC) — VALORANT Tactical Scouting, Utility Placement & Operator Profiler
**Tagline:** From stat lines to signing decisions — percentile scouting ratings with sample-size shrinkage, role fit, and one-click coach reports.
**Repo:** https://github.com/lmuse0235/scoutforge
**Demo video:** TODO — upload `demo/scoutforge-demo.mp4` publicly to YouTube (≤3 min) and paste link here.

---

## Inspiration

Scouts and coaches drown in raw stat lines. A player table with ACS, KDA,
KAST, ADR, clutch and entry numbers across different roles and wildly
different map counts does not answer the only question that matters: **who do
we trial?** Worse, naive leaderboards crown small-sample wonders — a player
with three great maps outranks a proven starter. ScoutForge was built to
turn player match aggregates into a defensible signing decision, with the
guardrails a coaching staff would actually trust.

## What it does

- **Power rankings** — 9 metrics (ACS, KDA, KAST, ADR, HS%, clutch, entry,
  utility, consistency) are converted to league percentiles and weighted
  into one 0–100 rating with a letter grade.
- **Sample-size shrinkage** — confidence `min(1, maps/40)` pulls few-map
  players toward the league average (50), so a 3-map wonder cannot top the
  board.
- **Role fit** — every player is scored as Duelist / Initiator / Controller /
  Sentinel / Flex from the metrics that actually define each role.
- **Head-to-head compare** — pick any two players: percentile bar chart plus
  per-metric winners.
- **Scouting report** — strengths, watch-outs, sample-size caution and a
  sign / monitor / pass verdict, downloadable as Markdown a coach can paste
  into a recruitment doc.
- **Bring your own data** — import a CSV with the same columns; rankings
  recompute instantly. No API keys, no scraping, works fully offline. The
  bundled dataset is synthetic sample data with fictional players/teams
  (12 players, 4 teams), clearly labeled as such.

On the bundled sample data the engine ranks **Tempo (Ember, Flex, 34 maps)
#1 at 71.4, grade A** — 96th percentile in KDA, KAST and ADR — ahead of
Havoc (63.0) and Quill (60.2), and its report verdict is "Priority target —
schedule trial."

## Methodology write-up

**Problem framing.** Category 1 asks for tactical scouting and player
profiling. The core difficulty is comparability: raw metrics live on
different scales, roles value different metrics, and sample sizes differ.
ScoutForge solves comparability in three explicit steps, each inspectable in
`src/engine.js`:

1. **Percentiles, not raw values.** Each metric is converted to a league
   percentile (`100 × (below + 0.5 × equal) / n`). A 96th-percentile KAST
   and a 96th-percentile ADR now mean the same thing — "better than almost
   everyone" — regardless of units or role baselines.
2. **Explicit weighted rating.** Percentiles are combined with published
   weights (ACS .20, KDA .16, ADR .14, KAST .12, clutch .10, entry .08,
   utility .08, consistency .07, HS% .05). Weights are constants a coaching
   staff can tune to their system; nothing is a black box.
3. **Bayesian-style shrinkage for sample size.** The rating is blended
   toward the league average (50) by confidence `min(1, maps/40)`. A player
   with 40+ maps keeps their full score; a 10-map player keeps only a
   quarter of their deviation from average. This directly attacks the most
   common scouting-analytics failure — overrating small samples. Example
   from the sample data: Echo's raw 56.1 over 21 maps adjusts to 53.2;
   Rogue's raw 24.3 over 22 maps adjusts up to 35.9.

**Role fit** re-weights the same percentiles per role (e.g. Duelist =
.4·ACS + .3·entry + .3·ADR; Sentinel = .4·clutch + .3·KAST +
.3·consistency), so a player's best role is derived from evidence, not
their listed position — useful for spotting role swaps in trials.

**Verdicts, not just numbers.** The scouting report translates the rating
into an action (≥65 priority target / schedule trial; ≥55 viable / monitor;
below that development prospect), lists the top-3 strength percentiles and
bottom-2 watch-outs, and flags small samples explicitly. Every number in
the report traces back to a percentile the coach can verify in the compare
view.

**Data ethics.** No Riot proprietary assets, no scraping, no real player
data: the bundled set is synthetic and labeled, and CSV import lets a team
run the same engine on data they legitimately hold (e.g. their own GRID
exports — note official GRID starter data itself is never committed to this
repo, per hackathon rules).

## JetBrains tools used

- **IntelliJ IDEA** — the project was developed as an IntelliJ IDEA project
  (`.idea/` committed, including a **Tests** run configuration). The pure
  analysis engine (`src/engine.js`) was edited and unit-tested inside
  IntelliJ's Node.js test runner; inspections caught unused imports and type
  slips before commit, and the built-in preview served `index.html` during
  UI work. Judges can open the folder in IntelliJ IDEA (or WebStorm), run
  the Tests configuration, and serve `index.html` with the built-in preview
  or any static server.

## How we built it

A pure-function JavaScript engine (`src/engine.js`, zero dependencies) does
all analysis — percentiles, weighted rating, shrinkage, role fit, team
summaries, comparison, report generation, CSV parsing — so the identical
code runs in the browser and under `node --test`. The UI (`index.html`) is a
single static page: rankings table, team summaries, canvas compare chart,
click-to-report with Markdown download, and live CSV import. 9 engine tests
cover percentile math, shrinkage behavior, role fit, comparison winners,
report content, and CSV parsing.

## Challenges we ran into

- **Making metrics comparable** without hiding the methodology — solved with
  percentiles plus explicit, tunable weights instead of a learned model no
  coach could interrogate.
- **Small-sample hype** — the shrinkage blend had to be strong enough to
  demote 3-map wonders but weak enough that a genuinely great 25-map player
  still surfaces; `maps/40` was the balance point, verified in tests.
- **Honest demo data** — real player data would imply endorsement/accuracy
  we cannot claim, so the sample set is synthetic, fictional, and labeled in
  the UI, README, and demo video.

## Accomplishments that we're proud of

- One engine, every surface: rankings, compare, role fit and reports can
  never disagree because they run the identical pure functions.
- The shrinkage guardrail is visible in the product, not buried — raw vs
  adjusted scores are shown side by side in the demo.
- Fully offline, zero dependencies, zero API keys: a coach can open it on a
  plane and scout from a CSV.

## What we learned

- Percentile framing is how coaches already talk ("top-decile entry
  player"); mirroring that language made the tool instantly legible.
- Explicit weights beat a black-box model for trust — staff can argue with a
  weight, not with an oracle.
- IntelliJ's test runner + inspections made a zero-dependency engine easy to
  keep honest: every methodology change had a failing test first.

## What's next

- Optional GRID starter-data importer (local-only, respecting the
  no-redistribution rule) to profile real VCT series aggregates.
- Utility-placement heatmaps for Category 1's placement angle, from
  ability-supplement coordinates.
- Per-map/agent splits and trend-over-time ratings to catch rising prospects
  before their aggregate does.

## Testing instructions for judges

1. Clone https://github.com/lmuse0235/scoutforge and open it in IntelliJ
   IDEA (or any editor).
2. Run `npm test` — 9 engine tests should pass.
3. Serve the folder (`npx serve .`) and open `index.html`: power rankings
   load with Tempo #1 (71.4, grade A).
4. Click Tempo for the scouting report; download the Markdown.
5. Compare Tempo vs Havoc in the compare view.
6. Import any CSV with the same columns as `data/players.json` fields —
   rankings recompute instantly, offline.

## Bonus: Best AI-Powered Workflow Story (optional)

TODO if entering: short case study / video on how IntelliJ IDEA inspections
and the integrated test runner accelerated the engine-first workflow
(test-first methodology changes, instant reruns, no build step). The demo
video's closing segment covers the IntelliJ setup briefly.
