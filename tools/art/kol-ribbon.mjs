// KOL's page-long paper ribbon, drawn by ion's film engine (Vision): ion's cut-paper look (layered sheets, a lit lip,
// three soft shadows, paper tooth) in ion's palette (red, orange, amber, cream, then light to deep blue), shaped as KOL's
// own: the bundle swells and narrows along its length like a voice's waveform.
// One tall picture is rendered as tiles (Vision refuses frames over 7680 px); every tile draws the same whole-page
// geometry and shows its own slice (params.y0), so the tiles join with no seam. tools/art/ribbon.sh does the stitching.
//   sh tools/hero/run.sh still tools/art/kol-ribbon.mjs 0 --params tools/art/ribbon-desk.params.json --out <dir>
// params: width, height (this tile), pageH (the whole picture), y0 (this tile's top in the picture), route ([[x share,
//   y share]] waypoints of the centre line, in the picture), gap (px between sheet edges at the widest), swell (0 even
//   .. 1 full voice), colors (outer-left to outer-right, cream in the middle), ground, seed, pools (light pools: true).
export default function build(lib, params) {
  const W = params.width ?? 1600, H = params.height ?? 2000, PH = params.pageH ?? H, y0 = params.y0 ?? 0;
  const k = lib.with({ fps: 30, frames: 1, seed: params.seed ?? 5, width: W, height: H });
  const ground = params.ground ?? "#0A0A0B";
  const cols = params.colors ?? [
    "#8E2A24", "#B03A2C", "#CC4B30", "#E1673A", "#EB8A3C", "#F1AE45", "#ECE3C8", "#B6CCE6", "#8FB1E2", "#6592DC", "#4574D0", "#3258B4", "#27449A",
  ];
  const n = cols.length, mid = (n - 1) / 2;
  const gapMax = params.gap ?? 40, swell = params.swell ?? 0.75, S = params.scale ?? 1;
  const route = params.route ?? [[0.8, 0], [0.7, 0.3], [0.3, 0.6], [0.7, 1]];

  // The centre line through the route, in picture px, evened out by arc length.
  const pts = route.map(([x, y]) => [x * W, y * PH]);
  const dense = k.spline([[pts[0][0], pts[0][1] - 600], ...pts, [pts[pts.length - 1][0], pts[pts.length - 1][1] + 600]], 40);
  const STEP = 14;
  let total = 0; for (let i = 1; i < dense.length; i++) total += k.len(k.sub(dense[i], dense[i - 1]));
  const centre = k.resample(dense, Math.max(8, Math.round(total / STEP)));
  const N = centre.length, nrm = k.normals(centre);

  // The voice: a few slow sines in px along the line, 0 (a hush) to 1 (a loud word), with a floor so it never closes.
  const env = (s) => {
    const v = 0.5 + 0.3 * Math.sin(s / 520 * S + 1.1) + 0.22 * Math.sin(s / 213 * S + 2.3) + 0.16 * Math.sin(s / 1130 * S + 0.4) + 0.08 * Math.sin(s / 97 * S);
    return k.clamp(v);
  };
  const gapAt = (i) => gapMax * ((1 - swell) + swell * (0.18 + 0.82 * env(i * STEP)));
  // Each sheet's edge wanders a little on its own so the sheets are hand-cut, never parallel: a relative wobble.
  const pos = (j) => (Math.abs(j) < 0.5 ? 0 : Math.sign(j) * (Math.abs(j) + 1));
  const edge = (j) => centre.map((p, i) => {
    const wob = 1 + 0.16 * Math.sin(i * STEP / (380 + 41 * Math.abs(j)) + j * 1.9) + 0.07 * Math.sin(i * STEP / (140 + 17 * Math.abs(j)) + j * 0.7);
    return k.add(p, k.mul(nrm[i], -j * gapAt(i) * wob));
  });

  // Only the part of the line on this tile (and a margin for shadows) is drawn.
  const inTile = (p) => p[1] > y0 - 360 && p[1] < y0 + H + 360;
  const idx = centre.map((p, i) => (inTile(p) ? i : -1)).filter((i) => i >= 0);
  const a = Math.max(0, (idx[0] ?? 0) - 2), b = Math.min(N - 1, (idx[idx.length - 1] ?? 0) + 2);
  const shift = (line) => line.slice(a, b + 1).map(([x, y]) => [k.round(x, 1), k.round(y - y0, 1)]);

  const layers = [];
  if (idx.length > 1) {
    for (let s = 0; s < n; s++) {
      const j = s - mid, top = Math.abs(j) < 0.5;
      // Outer sheets lowest, each reaching in to the middle line, the cream one spanning both sides of it, widest.
      const e1 = top ? edge(-1.5) : j < 0 ? edge(pos(j)) : edge(0), e2 = top ? edge(1.5) : j < 0 ? edge(0) : edge(pos(j));
      const outline = [...shift(e1), ...shift(e2).reverse()];
      const rank = Math.abs(j);
      layers.push({ _j: j, ...k.shape(`sheet${s}`, outline, {
        smooth: true, fill: cols[s], stroke: k.litEdge(cols[s], { width: 2.2, lighten: 0.42 }),
        shadows: k.layeredShadows({ height: 0.4 + 0.05 * (n - rank) / n }), z: 0, texture: params.tooth ?? 0.5, name: `Sheet ${s + 1}`,
      }) });
    }
  }

  // Pools of light on the ground, in the picture's own px: warm on the red side, cool on the blue (the ground itself stays
  // the page's black far from the bundle so the picture has no edge).
  const pools = [];
  if (params.pools !== false) {
    for (let i = 0, c = 0; i < N; i += Math.round(900 / STEP), c++) {
      const p = centre[i], side = c % 2 ? 1 : -1, nn = nrm[i];
      const q = k.add(p, k.mul(nn, side * 330));
      if (q[1] < y0 - 900 || q[1] > y0 + H + 900) continue;
      pools.push(k.shape(`pool${c}`, k.ellipse(q[0], q[1] - y0, 560, 820, 56), { fill: "#141D40", opacity: 0.55, blur: 240, z: 0, name: `Pool ${c}` }));
    }
  }

  return k.project({
    width: W, height: H, background: ground, seed: params.seed ?? 5,
    look: { tonemap: "channels", shoulder: 0.4, grain: { amount: 0.008, size: 1.1 }, dither: "still" },
    shots: [k.shot("ribbon", 1 / 30, [...pools, ...layers.sort((p, q) => Math.abs(q._j) - Math.abs(p._j)).map(({ _j, ...l }) => l)], { name: "KOL ribbon" })],
  });
}
