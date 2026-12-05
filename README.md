[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/TvvT0712-nb/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/TvvT0712-nb/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

# news-image-20261205 — "Sum up 5 December's world news in one image"

A newspaper front page for **Saturday 5 December 2026**: one lead, not a grid.

- **Hero:** Papua unrest — 62 dead, 39 in Wamena, 11,111 displaced, the day's deadliest
  confirmed story, drawn as burning shops under a dusk sky with people fleeing.
- **Day sentence:** "Papua counts 62 dead, Kyiv mourns under fresh missiles, and Wall
  Street sinks on a jobs shock." — three true facts, each pointing at a card.
- **Numbers strip:** 6 numerals, two of them contrast pairs (−6,000 vs +90K expected
  jobs; 6 months vs 5 years sought for Bolton).
- **Chart-card:** the US jobs miss drawn as two bars — forecast +90K against actual
  −6,000 — because the data is the story.
- **Map band:** full-width, pins numbered to match the 11 illustrated cards, region
  counts printed on the map: EUROPE 6 · ASIA-PACIFIC 6 · AMERICAS 7 ·
  MIDDLE EAST 4 · AFRICA 4 = 27 stories.
- **27 stories total** (11 illustrated + 16 briefs), every figure verified on Dec 5
  before use; sources per story; honest DATE CHECK names kept non-Dec-5 items
  (Kim's visit ended Dec 3; Venezuela return Dec 3; chess Game 9 Dec 4) and
  excluded items (Gaia map Dec 2; Sarov blast Dec 3; Dune 3 premiere Dec 2).

## How it is built

The image is rendered from `src/page.html` — hand-written HTML + CSS + inline-SVG
scenes — screenshotted at 1024×1024 with headless Chromium from local system
fonts only, and committed as `entry.png`.

```sh
node tools/render.mjs            # render once
node tools/render.mjs --twice    # render twice; fails unless byte-identical
node --test test.mjs             # tests: markers, region arithmetic, PNG validity, determinism
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` is the simplest entry the competition's RULES.txt blesses: a repository
holding the image and a program that copies it to the output directory. Node 22,
standard library only, no network, no clock, no randomness — two runs write
byte-identical files.

## License

MIT — see [LICENSE](LICENSE).
