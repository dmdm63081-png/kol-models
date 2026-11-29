# KOL background art (Vision)
- `kol-ribbon.mjs` + `ribbon.sh`: the page-long paper ribbon, rendered in 2000 px tiles and stitched (`ribbon-desk.params.json`, `ribbon-phone.params.json`). Needs `VISION_DIR` (see tools/hero/run.sh). Mirror it in CSS with `transform:scaleX(-1)` for RTL.
- `kol-hero.mjs`: the hero loop (`hero-desk/phone.params.json`, 720 frames, seamless, linear drift) and, with `"still":true`, the CTA and privacy stills (`cta.params.json`, `privacy.params.json`). Encode: x264 -preset slower -crf 28 -tune none -x264-params aq-mode=3, bt709, yuv420p.
- Do not use a `z` on sheets: depth perspective shifts them per tile. Order is the array order.
