# CS Atlas · Pathfinding lab

**English** · [简体中文](README.zh-CN.md) · [Live demo](https://sol-aurora.github.io/CS-Atlas/) · [Mobile view](docs/mobile-en.jpg) · [MIT](LICENSE)

Why does one search expand 149 cells while another reaches the same goal in 51? Run Dijkstra and A* on a shared map, change the terrain and see when that advantage disappears.

![Seed 45 after both searches finish, showing equal cost and different explored areas](docs/lab-en.jpg)

## Try it in 30 seconds

1. Press **Play** on Seed 45. Drag the timeline to step 51. A* has reached G while Dijkstra is still searching.
2. Skip to the end. Both paths cost 22. Compare the dotted areas and the solid route lines.
3. Select **Single corridor** and play again. What can a distance estimate change when there is only one way forward?

Switch languages at any time. Your choice is saved locally when storage is available. The simulation continues from the same step.

## Five experiments

| Map | Question | Dijkstra expanded | A* expanded | Minimum cost |
| --- | --- | ---: | ---: | ---: |
| Seed 45 | How much terrain gets explored? | 149 | 51 | 22 |
| Open field | What happens without walls? | 205 | 21 | 20 |
| Detour | Where is the gap? | 194 | 111 | 26 |
| Weighted terrain | Can 17 moves beat 15? | 185 | 25 | 17 |
| Single corridor | Can both do the same work? | 16 | 16 | 15 |

**Edit** · Choose a brush, then tap or drag on either grid. Select View to scroll freely. With a grid focused, use arrows to move and Enter or Space to paint. Esc pauses and exits editing. Reset rewinds your map. Restore Seed 45 discards edits. Moving an endpoint makes its cell cost 1.

**Share** · Copy map link stores only the two endpoints and 216 terrain digits in a versioned URL fragment. Recipients start at step zero. Invalid links fall back to Seed 45. A localhost link requires the same local server. Offline files target the public demo, which must support the same link format.

## What the numbers mean

Each move enters one horizontal or vertical neighbor. Ordinary cells cost 1, numbered cells cost 5 and walls block entry. S is free. A dashed outline marks the frontier, dots mark expansion and a line traces the final route.

Dijkstra minimizes the known cost g. A* minimizes g + h, where h is Manhattan distance times the smallest entry cost. A move can reduce h by at most its cost, so the heuristic is consistent. Both searches stop when G is selected for expansion. Ties favor the topmost, then leftmost cell. Counts include the start and any expanded goal. Different optimal routes can have equal cost.

Playback uses precomputed frames. Expansion counts alone cannot predict runtime. On this bounded four-neighbor grid, linear minimum selection takes O(V²) time and keeping frontier snapshots uses O(V²) space in the worst case. The small fixed grid keeps the code easy to inspect.

## Run locally

Open `index.html` directly or extract the [source ZIP](https://github.com/Sol-Aurora/CS-Atlas/archive/refs/heads/main.zip) first. No build, dependencies or backend. Run `node --test` with Node.js 24. The suite includes a separate Bellman–Ford reference, 400 generated grids, preset regressions, link validation and simulated UI controls.

[Search](search.js) · [Maps and links](lab.js) · [Translations](i18n.js) · [Interface](ui.js) · [Design](docs/DESIGN.md) · [Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md)

[GitHub Actions](.github/workflows/site.yml) runs tests on pull requests and main. Successful main builds can deploy to Pages. Forks should update the demo URL and offline sharing target.

Code, original SVG artwork and screenshots are available under the [MIT License](LICENSE) © 2026 Sol-Aurora.
