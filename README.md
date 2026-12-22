# CS Atlas

**English** · [简体中文](README.zh-CN.md) · [Open the lab](https://sol-aurora.github.io/CS-Atlas/) · [MIT](LICENSE)

How can two searches find the same minimum cost while exploring different parts of a map? Run Dijkstra and A* side by side, change one cell, then replay both searches from the beginning.

![Dijkstra explores a broad area while A* heads toward the goal on the same weighted grid](comparison.gif)

## Try a 30-second experiment

The controls are in Chinese. Open the lab or [download the ZIP](https://github.com/Sol-Aurora/CS-Atlas/archive/refs/heads/main.zip), extract it and open `index.html` in a browser. No server, packages or network connection required after download.

1. Press **播放** (play). Pause at step 51 with **暂停** or drag the timeline there. A* has reached G. Use **单步** (step) to watch Dijkstra continue.
2. Choose **墙** (wall) and block the remaining entrances to G on either grid. Both maps update together. Play to the end and look for **无解** (unreachable).
3. Select **擦除** (erase) to reopen a gap. Paint **权重** (cost 5) across the route. When is a longer route cheaper?

**重置** rewinds without losing edits. **恢复原图** restores seed 45. Move **S** or **G** onto a cell to make it ordinary terrain. If they coincide, the cost is zero.

## Read the result

| Seed 45 · 18 × 12 | Priority | Expanded | Path cost |
| --- | --- | ---: | ---: |
| Dijkstra | g | 149 | 22 |
| A* | g + h | 51 | 22 |

Each move enters an orthogonal neighbor and costs 1 or 5. The start is free. Dark walls block movement. Pale cells have been expanded, saturated cells are waiting and gold marks the final route.

**g** is the best cost found so far. **h** is Manhattan distance times the minimum traversable cost. One move can reduce that estimate by at most the cost of the move, so the heuristic is consistent. Both searches break ties in row-major order and stop when G is removed from the frontier. Counts include S and G.

These numbers describe one map. Playback uses precomputed frames and does not measure execution time. A* is not always faster.

## Develop

Run `node --test` with Node.js 24. [Search tests](search.test.js) compare both algorithms with Bellman–Ford on four edge cases and 300 generated grids. [Control tests](ui.test.js) use a simulated DOM. For a manual check, try overlapping endpoints and resetting after an edit.

[search.js](search.js) records the search, and [ui.js](ui.js) renders synchronized SVG grids. Linear selection and frontier snapshots use up to O(V²) time and space on these small grids. On Windows, `python gif.py` recreates the illustration with Node.js and Pillow.

The [workflow](.github/workflows/site.yml) tests pull requests and main. Only successful main builds can deploy to GitHub Pages. For a fork, select GitHub Actions under Settings → Pages and update the demo links.

[MIT License](LICENSE) © 2026 Sol-Aurora
