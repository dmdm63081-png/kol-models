// KOL's first-screen film, made with ion's film engine (Vision): KOL's mark as cut paper. A row of paper bars, a
// voice's level, rises and falls in the colours of ion's films; the middle bar is ion's own "i", its blue dot above it,
// standing still while the voice moves round it. Paper ribbons, the page's river, drift behind on a lamp-lit card.
// Every move is a sway whose period divides the shot, so the film loops without a seam.
//
//   vision still tools/hero/kol-hero.mjs 0,45,90 --params tools/hero/wide.params.json
//   vision render tools/hero/kol-hero.mjs --params tools/hero/wide.params.json
//
// params: width, height (the frame), cx, cy (the row's middle, as shares of the frame), bars (how many, odd), barW,
// gap, maxH (px), ribbonY (where the ribbons run, a share of the height), frames (the loop, at 30 fps), seed.
export default function build(lib, params) {
  const fps = 30, frames = params.frames ?? 180;
  const k = lib.with({ fps, frames, seed: params.seed ?? 5, width: params.width ?? 1920, height: params.height ?? 1080 });
  const W = k.frame.width, H = k.frame.height;
  const ground = "#141633";
  const bands = ["#9D2F22", "#C8442C", "#E0702E", "#EDA23C", "#EFE2C6", "#A7C6EA", "#5B8EE0", "#2C5BD0"];
  const n = params.bars ?? 15, mid = (n - 1) / 2;
  const bw = params.barW ?? 46, gap = params.gap ?? 22, maxH = params.maxH ?? 520;
  const cx = W * (params.cx ?? 0.42), cy = H * (params.cy ?? 0.42);

  // A capsule's outline, centred on (x, y).
  const capsule = (x, y, w, h) => {
    const r = w / 2, top = y - h / 2 + r, bot = y + h / 2 - r, pts = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI + (Math.PI * i) / 24; pts.push([x + r * Math.cos(a), top + r * Math.sin(a)]); }
    for (let i = 0; i <= 24; i++) { const a = (Math.PI * i) / 24; pts.push([x + r * Math.cos(a), bot + r * Math.sin(a)]); }
    return pts;
  };

  // The lamp's pool on the card, and a second, cooler light low on the other side.
  const pool = k.shape("pool", k.ellipse(cx, cy, W * 0.42, H * 0.46, 72), { fill: k.shade(ground, 0.12), blur: 240, z: -90, name: "The lamp's pool" });
  const cool = k.shape("cool", k.ellipse(W * 0.86, H * 0.9, W * 0.3, H * 0.3, 48), { fill: "#1C2350", blur: 200, z: -92, name: "A cool light low on the right" });

  // The river behind: three paper ribbons across the card's lower part, each swaying slowly.
  const river = k.repeat(3, (i) => {
    const y0 = H * ((params.ribbonY ?? 0.8) + i * 0.065);
    const spine = k.spline([[-120, y0 + 60], [W * 0.3, y0 - 40 - i * 20], [W * 0.62, y0 + 30], [W + 120, y0 - 50 + i * 30]], 24);
    const outline = k.strip(spine, (t) => 70 - i * 14 + 18 * Math.sin(t * 6.28 * 2 + i));
    const c = bands[[1, 4, 7][i]];
    const layer = k.shape(`ribbon${i}`, outline, { smooth: true, fill: c, stroke: k.litEdge(c, { width: 2 }), shadows: k.layeredShadows({ height: 0.3 + i * 0.1 }), z: -40 + i * 6, name: `Ribbon ${i + 1}` });
    k.drift(layer, "y", { from: layer.y, speed: 0, wave: { amp: 10 + i * 4, period: [90, 60, 180][i] / fps, phase: i * 0.7 } });
    return layer;
  });

  // The voice: each bar's height from a smooth envelope, swaying at periods that divide the loop.
  const periods = [90, 60, 45, 36, 30];
  const bars = k.repeat(n, (i) => {
    const d = Math.abs(i - mid) / mid; // 0 in the middle, 1 at the ends
    // The others stay under the i at the top of their sway (it is the tallest, as in KOL's mark).
    const h = Math.max(bw, maxH * 0.7 * (0.24 + 0.76 * Math.pow(1 - d, 1.3)) * (0.82 + 0.18 * Math.sin(i * 2.3)));
    const x = cx + (i - mid) * (bw + gap);
    const isI = i === mid;
    const t = i / (n - 1);
    const c = isI ? "#F5F5F7" : k.ramp(bands, t);
    // Path data with a padded box: the shape is drawn into a texture of its box, so its blurred shadow needs room.
    const outline = capsule(x, cy, bw, isI ? maxH : h);
    const [x0, y0, x1, y1] = k.bounds(outline);
    const pad = 70;
    const bar = k.shape(`bar${i}`, k.toPath(outline, { smooth: false }), {
      box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad],
      fill: c,
      z: 10 + (isI ? 6 : 0),
      name: isI ? "The i: ion's stroke" : `Bar ${i + 1}`,
    });
    if (!isI) {
      k.pivot(bar, [x, cy]);
      const p = periods[(i * 3) % periods.length];
      k.drift(bar, "scaleY", { from: 1, speed: 0, wave: { amp: 0.14 + 0.18 * (1 - d), period: p / fps, phase: i * 1.37 } });
    }
    // Its soft shadow on the card as a layer of its own (moves with it), not clipped at its box.
    return [k.shadowOf(bar, { dx: 10, dy: 16, blur: 22, opacity: 0.5, color: "#05060F" }), bar];
  }).flat();

  // ion's dot above the i: a rounded square turned 45°, ion blue, bobbing a little.
  const iTop = cy - maxH / 2;
  const side = bw;
  const dotY = iTop - side * 1.24;
  const dot = k.rect("dot", { x: cx, y: dotY, width: side, height: side, fill: "#3B82F6", stroke: k.litEdge("#3B82F6", { width: 3 }), shadows: k.layeredShadows({ height: 1 }), rotateZ: 45, z: 24, name: "ion's dot" });
  k.drift(dot, "y", { from: dotY, speed: 0, wave: { amp: 6, period: 90 / fps, phase: 0 } });

  return k.project({
    background: ground,
    seed: params.seed ?? 5,
    look: { grain: { amount: 0.03 }, vignette: { amount: 0.35 } },
    shots: [k.shot("kol", frames / fps, [pool, cool, ...river, ...bars, dot], { name: "KOL's mark as paper, speaking", camera: { moves: [k.cameraMove("dolly", 1.04)] } })],
  });
}
