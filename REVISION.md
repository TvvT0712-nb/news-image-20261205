# REVISION NOTES — news-image-20261205

## Build
- v1 render: 341,009 B, sha256 eaf26183bc04fe72a2d8aa5fbb152cabefea4bcc2a77b2181a79676fd1f674ff
- Reverse-review round 1 (self, visual): timeline clipped both ends; hero WHY clipped;
  Kyiv WHY clipped; US-jobs WHY clipped; chess "41 MOVES" clipped; Bolton "6 MO" clipped;
  footer clipped both ends; map Europe pins overlapping.
- Fixes: timeline shortened + 10px; hero headline 36→33px, standfirst shortened;
  Kyiv deck shortened; US-jobs WHY shortened; chess labels moved left; Bolton labels
  moved left; footer shortened + 9px; map pins 2/6 separated, leader lines removed.
- v2 render: 335,494 B, sha256 bc5e0f10b2f3ef2b562e927b9a8ba310b2a4dad2ae65260c846c4dce74d35aa6
  — two renders byte-identical; all 6 tests pass.
- 300px downscale viewed: date, hero headline, numbers strip and map all read.

## Local head-to-head (diagnostic, NOT a submit gate; judge = builder's own model,
## RULES.txt criteria verbatim, both orders, score per call = 0.5 + margin/10)

- vs r1 (Dec-4 #1, 990,690): criterion 1 level (both name their day); criterion 2
  near-level (r1 29 stories vs 27); criterion 3 differs by much more — hero hierarchy
  + scene-rule smalls + contrast pairs + day sentence vs flat grid + pictogram smalls.
  Margin 3 (mine first) / 2 (r1 first) → scores 0.8 / 0.7, mean 0.75 → WIN.
- vs r50 (Dec-4 #50, 986,844): same, plus r50 leads with an unverified CLAIM and
  buries its numbers strip mid-page. Margin 3 / 3 → 0.8 / 0.8, mean 0.80 → WIN.
- vs our v4 (974,178): flat grid, ticker, pictogram smalls, sidebar map, 31-vs-32
  region arithmetic error, two-tone date. Margin 3 / 3 → 0.8 / 0.8, mean 0.80 → WIN.
- Verdict: new design wins all three games. No iteration round needed; the one
  revision round already spent was the visual fix round above. Self-judgement caveat:
  the builder judged its own work; the real judge may score the hierarchy gap closer
  (margins 1–2 rather than 2–3). Weak points that remain: briefs still grey at 300px
  (same as the top 5); Bolton/Mercosur scenes are schematic; hero stick figures are
  simple; map pins 3/7 sit close together on the US east coast.

## Security check (HARD GATE — bug-hunter 5-phase audit, subagent)
- Verdict: **0 Critical/High standing, 0 Medium.** No findings; 14 candidates killed
  (listed in the audit handoff); 2 hardening notes accepted as-is: N1 `--no-sandbox`
  in dev-only render.mjs (renders only the repo's own committed static page),
  N2 `MAKEFUN_OUTPUT_DIR` unsanitized (grader-supplied; fixed filename + fixed bytes).
- The audit was static (no code executed by the auditor); determinism and tests were
  verified live by the builder: two Chromium renders byte-identical, 6/6 tests pass.
- No fixes required; no re-audit needed (no files changed after the audit).
Papua unrest, 62 dead (39 in Wamena), 11,111 displaced — most deaths, confirmed by
national police Friday, depictable scene. Kyiv (Day of Mourning + new evening attack)
is tier-2; the Hormuz CLAIM is a small with its badge, never the hero.

## Arithmetic check
Region counts on map: EUROPE 6 + ASIA-PACIFIC 6 + MIDDLE EAST 4 + AMERICAS 7 +
AFRICA 4 = 27 = 11 illustrated + 16 briefs. Verified by test.
