// KOL's hero: cut-paper sheets (ion's palette and material, drawn by Vision) forming one broad sound wave across the screen,
// its sheets swelling and narrowing like a voice. It is a seamless loop that cannot bounce: every sheet is one long wavy shape
// whose outline repeats every `period` px, and the shape slides sideways by exactly one period (or two) over the loop, linearly,
// so frame `frames` equals frame 0 and nothing ever eases, overshoots or moves up and down.
//   sh tools/hero/run.sh still  tools/art/kol-hero.mjs 0,360 --params tools/art/hero-desk.params.json --out <dir>
//   sh tools/hero/run.sh render tools/art/kol-hero.mjs --params tools/art/hero-desk.params.json --out master.mp4 --crf 16
// params: width, height, frames (loop length at 30 fps), period (px of the repeat), y (the wave's middle, share of height), amp
//   (px the wave rises and falls), gap (px between sheet edges at the widest), shear (px the bundle fans wider toward the right),
//   dir (1 slides right, -1 left), phase, colors, ground, seed, still (true: no motion, for stills of other sizes).
export default function build(lib, params) {
  const W = params.width ?? 2400, H = params.height ?? 1100, F = params.frames ?? 720, P = params.period ?? 1500;
  const k = lib.with({ fps: 30, frames: F, seed: params.seed ?? 11, width: W, height: H });
  const ground = params.ground ?? "#0A0A0B";
  const cols = params.colors ?? ["#8E2A24", "#B03A2C", "#CC4B30", "#E1673A", "#EB8A3C", "#F1AE45", "#ECE3C8", "#B6CCE6", "#8FB1E2", "#6592DC", "#4574D0", "#3258B4", "#27449A"];
  const n = cols.length, mid = (n - 1) / 2, gapMax = params.gap ?? 40, dir = params.dir ?? 1, ph = params.phase ?? 0.3;
  const yc = (params.y ?? 0.36) * H, amp = params.amp ?? 130;
  const TAU = Math.PI * 2, u = (x) => (x / P) * TAU + ph;   // all shapes are sums of whole harmonics of P: exactly periodic
  const centreY = (x) => yc + amp * (Math.sin(u(x)) + 0.28 * Math.sin(2 * u(x) + 1.3));
  // The voice's envelope along the wave (0 hush .. 1 loud), whole harmonics only.
  const env = (x) => 0.5 + 0.5 * Math.tanh(2.0 * (0.34 * Math.sin(u(x) + 2.1) + 0.2 * Math.sin(2 * u(x) + 0.6) + 0.12 * Math.sin(3 * u(x) + 4.0)));
  const gapAt = (x) => gapMax * (0.22 + 0.78 * env(x));
  const pos = (j) => (Math.abs(j) < 0.5 ? 0 : Math.sign(j) * (Math.abs(j) + 1));
  const wob = (x, o) => 1 + 0.14 * Math.sin(2 * u(x) + o * 1.9) + 0.06 * Math.sin(3 * u(x) + o * 0.7);
  const edgeY = (x, o) => centreY(x) - o * gapAt(x) * wob(x, o);   // o > 0 above the middle (red side), < 0 below (blue side)

  const step = 24, shift = P * (params.still ? 0 : 1);
  const x0 = -shift * (dir > 0 ? 1 : 0) - 200, x1 = W + shift * (dir > 0 ? 0 : 1) + 200;
  const xs = []; for (let x = x0; x <= x1; x += step) xs.push(x);
  const line = (o) => xs.map((x) => [k.round(x, 1), k.round(edgeY(x, o), 1)]);

  const layers = [];
  for (let s = 0; s < n; s++) {
    const j = s - mid, top = Math.abs(j) < 0.5;
    // Red sheets above the middle, blues below, cream across it; the farther out, the lower the sheet.
    const a = top ? line(1.5) : j < 0 ? line(-pos(j) * 1) : line(0), b = top ? line(-1.5) : j < 0 ? line(0) : line(-pos(j) * 1);
    const outline = [...a, ...b.slice().reverse()];
    const L = k.shape(`sheet${s}`, outline, { smooth: true, fill: cols[s], stroke: k.litEdge(cols[s], { width: 2.4, lighten: 0.42 }), shadows: k.layeredShadows({ height: 0.45 }), name: `Sheet ${s + 1}` });
    if (shift) L.animate = [k.track("x", [0, L.x], [F, L.x + dir * shift, "linear"])];
    layers.push({ r: Math.abs(j), L });
  }
  layers.sort((p, q) => q.r - p.r);
  // A cool pool of light under the bundle, a warm trace under its red edge; static, far behind.
  const pools = [
    k.shape("poolA", k.ellipse(W * 0.55, yc + 60, W * 0.5, H * 0.42, 64), { fill: "#18234A", opacity: 0.6, blur: 260, name: "Cool pool" }),
  ];
  const tooth = k.shape("tooth", k.ellipse(W / 2, H / 2, W, H, 8), { fill: "#FBFBFB", texture: params.tooth ?? 0.6, blend: "multiply", name: "Paper tooth" });
  tooth.shape = "rect"; delete tooth.path; delete tooth.viewBox; tooth.width = W + 20; tooth.height = H + 20; tooth.x = W / 2; tooth.y = H / 2;
  return k.project({
    width: W, height: H, background: ground, seed: params.seed ?? 11,
    look: { tonemap: "channels", shoulder: 0.4, grain: { amount: params.grain ?? 0.006, size: 1.1 }, dither: "still" },
    shots: [k.shot("hero", F / 30, [...pools, ...layers.map((q) => q.L), tooth], { name: "KOL hero" })],
  });
}
