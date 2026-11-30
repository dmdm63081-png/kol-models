# KOL paper art (Vision)

One program, `kol-paper.mjs`, draws every picture: a bundle of 11 cut-paper sheets (ion's ramp, deep red to cream to blue) whose
thickness swells and narrows along its length like a voice. Edges are a running sum of per-sheet thickness, so no sheet is ever
thinner than 60% of nominal and the swell comes from the whole bundle breathing. Sheets are near-equal (cream 1.4x), lie on their
outer neighbour and cast three soft, faint shadows on it; the lip is a faint 2 px rim on the lit edges only.
Needs `VISION_DIR` (see tools/hero/run.sh) and ffmpeg + python3.

| piece | params | how |
|---|---|---|
| `ribbon-desk.webp` 1600 x pageH, `ribbon-phone.webp` 586 x pageH (the page's measured height x 1.11 / x 1.5) | `ribbon-*.params.json` | `ribbon.sh params out.webp [q] [grain]` (renders 2000 px tiles, stitches, grains, encodes) |
| `hero-desk.mp4/.webp` 2400x1100, `hero-phone.mp4/.webp` 1080x1500 | `hero-*.params.json` | `vision render kol-paper.mjs --params ... --out master.mp4 --crf 14`, then `film.sh master.mp4 out.mp4 poster.webp 10 <crf>` |
| `cta-desk.webp`, `privacy-desk.webp` 2400x900 | `cta/privacy.params.json` | `vision still` frame 0, then `post.sh frame.png out.webp 14 82` |

- Right to left: the routes are drawn for the Hebrew page (ribbon on the side away from the plates, hero sweeping in from the top left,
  headline bottom right). For a left-to-right page render again with `"flip": true` (it mirrors the route, the colour order and the light
  together) - never `scaleX(-1)` in CSS, which would flip the light on the lips and shadows.
- Hero motion: the outlines are drawn once and each sheet (with its shadows) slides along the sweep on its own slow sine
  (`slide`: amp 50 px + 7 px per sheet from the cream, 20 s, whole number of cycles, so the loop is exact). Nothing eases, overshoots or
  moves across the sweep. Per-frame redrawing would be nicer but overruns Vision's 15 s / 64 MB program limits.
- Grain: `post.sh`/`film.sh` add one monochrome grain plate over the whole picture (ground included; it also dithers the dark
  gradients). The film's plate is static so x264 can skip it.
- Do not set a `z` on sheets: depth perspective shifts them per tile. Order is the array order.

- The ribbon is drawn on the darkest ground (#0D0D14) and `ribbon.sh` lifts it to ion's page gradient (#171829 -> #141526 -> #0D0D14) per row with `max(art, G(y) * min(1, art / G0))`, so sheets keep their colour and the picture sits on the CSS ground (`.ribbon`) with no visible rectangle. Re-measure the page (tools/measure2.mjs prints boxes in px), route the centre line past the free sides and behind the single glass surfaces, then render again.
