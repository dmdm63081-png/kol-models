// KOL's paper art, drawn by ion's film engine (Vision): one bundle of cut-paper sheets (ion's palette: red, orange, amber,
// ochre, cream, then light to deep blue) that swells and narrows along its length like a voice's waveform. The same program
// makes the page-long ribbon (tiled), the hero (still or loop) and the closing/privacy stills.
//   sh tools/hero/run.sh still tools/art/kol-paper.mjs 0 --params tools/art/<x>.params.json --out <dir>
//
// Geometry rules (they answer the first reviewer's complaints):
//  * Edges are a RUNNING SUM of per-sheet thickness, never `index * gap * wobble`, so every sheet keeps at least 60% of the
//    nominal thickness at every point. The swell comes from the whole bundle breathing (all sheets thicker together).
//  * Sheets are near-equal (cream 1.4x), lie on their outer neighbour and cast one soft shadow on it (three hand-made soft
//    layers, wide and faint); the lip is a faint 2 px rim only on edges facing the light.
//  * Light is a parameter (`flip` for the right-to-left version): the true RTL render mirrors the route, the colour order and
//    the light together, it is never a CSS scaleX.
// params: width, height (this tile), pageH + y0 (a tall picture drawn as tiles), route ([[x share of width, y share of
//   pageH]] centre line, shares may leave 0..1), unit (px of one sheet), grow ([[y share, factor]] unit along the page, the
//   hero's fan), swell (0..1 how much the bundle breathes), breath ([wavelength px, phase]), flip, glow (slate-ink glow
//   along the path, 0 off), ground, colors, seed, tooth, t/loop (hero animation, see `anim`).
export default function build(lib, params) {
  const W = params.width ?? 1600, H = params.height ?? 2000, PH = params.pageH ?? H, y0 = params.y0 ?? 0;
  const F = params.frames ?? 1, FPS = 30;
  const k = lib.with({ fps: FPS, frames: F, seed: params.seed ?? 5, width: W, height: H });
  const flip = !!params.flip;
  const ground = params.ground ?? "#0A0A0B";
  const cols = params.colors ?? ["#8C2E2A", "#A8382E", "#C94A32", "#E0702F", "#E9A23B", "#E8C25A", "#E9E2CC", "#B9CBE6", "#8CA9DC", "#5A82CF", "#2D55B8"];
  const n = cols.length;
  const c = params.cream ?? cols.findIndex((q) => /^#E[89]E[0-9A-F]CC$/i.test(q) || /^#E9E2CC$/i.test(q));
  const PX = params.px ?? 1, U = (params.unit ?? 44) * PX, swell = params.swell ?? 0.7, S = params.rhythm ?? 1;
  const rel = cols.map((_, i) => (i === c ? 1.4 : 1));
  // route: waypoints, or `wave` { mid, amp, cycles, phase, drift } = x share mid + amp * sin(...) down the page (smooth S-curves).
  const wv = params.wave;
  const waypoints = wv ? Array.from({ length: 41 }, (_, i) => { const y = -0.04 + (1.08 * i) / 40; return [wv.mid + (wv.drift ?? 0) * y + wv.amp * Math.sin(Math.PI * 2 * wv.cycles * y + wv.phase), y]; }) : (params.route ?? [[0.8, 0], [0.7, 0.3], [0.3, 0.6], [0.7, 1]]);
  const route = waypoints.map(([x, y]) => [(flip ? 1 - x : x) * W, y * PH]);
  const grow = params.grow ?? [[0, 1], [1, 1]];
  // grow: [[share of the path's length, factor]]: the unit along the path (the hero's fan opens from its corner).
  const growAt = (i) => {
    const t = i / Math.max(1, N - 1);
    for (let i = 1; i < grow.length; i++) if (t <= grow[i][0]) { const a = grow[i - 1], b = grow[i], u = k.clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); return a[1] + (b[1] - a[1]) * (u * u * (3 - 2 * u)); }
    return grow[grow.length - 1][1];
  };

  // The centre line through the route, evened out by arc length.
  const head = [route[0][0] + (route[0][0] - route[1][0]) * 0.8, route[0][1] + (route[0][1] - route[1][1]) * 0.8];
  const m = route.length, tail = [route[m - 1][0] + (route[m - 1][0] - route[m - 2][0]) * 0.8, route[m - 1][1] + (route[m - 1][1] - route[m - 2][1]) * 0.8];
  const dense = k.spline([head, ...route, tail], 40);
  const STEP = 12;
  let total = 0; for (let i = 1; i < dense.length; i++) total += k.len(k.sub(dense[i], dense[i - 1]));
  let N = 0;
  const centre = k.resample(dense, Math.max(8, Math.round(total / STEP)));
  N = centre.length; const nrm = k.normals(centre);

  // The voice, a few slow sines along the line; the whole bundle breathes with it (no sheet ever merges into another).
  const env = (s) => k.clamp(0.5 + 0.3 * Math.sin(s / 900 * S + 1.1) + 0.2 * Math.sin(s / 410 * S + 2.3) + 0.15 * Math.sin(s / 1700 * S + 0.4));
  // Motion (the hero): the outlines are drawn once and each sheet, with its shadows, SLIDES along the sweep on its own slow
  // sine, so the sheets glide against each other and the bundle's gaps and edges move. Every term is sin(2*pi*f/F*m + phase)
  // with m a whole number, so the loop closes exactly; nothing eases, overshoots or moves across the sweep. (Redrawing the
  // outlines every few frames would be cleaner but overruns Vision's 15 s / 64 MB program limits.)
  //   slide: { dir: [dx, dy] unit direction of the sweep, amp: px of the outermost sheet, grow: px more per sheet, phase: radians between neighbouring sheets (small = the bundle moves as one, so no sheet ever parts from its neighbour), every: frames between keys }
  const LOOP = F / FPS, SL = params.slide;
  const M = (params.margin ?? 420) * PX;
  const idx = centre.map((p, i) => (p[1] > y0 - M && p[1] < y0 + H + M && p[0] > -M * 3 && p[0] < W + M * 3 ? i : -1)).filter((i) => i >= 0);
  const a = Math.max(0, (idx[0] ?? 0) - 2), b = Math.min(N - 1, (idx[idx.length - 1] ?? 0) + 2);
  const lip = (col) => ({ width: (params.lipWidth ?? 2.2) * PX, color: k.shade(col, params.lip ?? 0.14), align: "inside", facing: { angle: params.lightAngle ?? (flip ? 48 : 132), spread: 100 } });
  const shadowCol = params.shadowColor ?? "#05060C";
  const shadows = (params.shadows ?? [[5, 12, 0.30], [16, 40, 0.24], [36, 90, 0.18]]).map(([d, bl, o]) => [d * PX, bl * PX, o]);
  const ov = U * 1.1;

  // The picture at time tSec: the sheets (and their shadows), outer to inner, the cream last.
  const scene = () => {
    const thick = (j, i) => {
      const s = i * STEP, g = growAt(i);
      const own = 1 + 0.1 * Math.sin(s / (330 + 41 * j) + j * 1.7);
      const v = (1 - swell) + swell * (0.62 + 0.78 * env(s));          // 0.62 .. 1.4 of nominal, breathing together
      return Math.max(0.62, v * own) * rel[j] * U * g;
    };
    // Edge offsets along the normal: edge j is the sum of the thicknesses before it, centred on the cream sheet.
    const E = Array.from({ length: n + 1 }, () => new Array(N));
    for (let i = a; i <= b; i++) {
      let cum = 0; const cs = [0];
      for (let j = 0; j < n; j++) { cum += thick(j, i); cs.push(cum); }
      const mid = (cs[c] + cs[c + 1]) / 2;
      for (let j = 0; j <= n; j++) E[j][i] = cs[j] - mid;
    }
    const edge = (j, d = 0) => { const out = []; for (let i = a; i <= b; i++) { const q = k.add(centre[i], k.mul(nrm[i], E[j][i] + d)); out.push([k.round(q[0], 1), k.round(q[1] - y0, 1)]); } return out; };
    const band = (j0, d0, j1, d1) => [...edge(j0, d0), ...edge(j1, d1).reverse()];
    const out = [];
    const drawSheet = (j, lo, hi, side) => {
      // lo/hi: the band's edges (edge index, extra px). Its shadows fall on what lies outside it.
      shadows.forEach(([d, bl, o], r) => out.push(k.shape(`sh${j}_${r}`, band(lo[0], lo[1] + (side <= 0 ? -d : 0), hi[0], hi[1] + (side >= 0 ? d : 0)), {
        smooth: true, fill: shadowCol, opacity: o, blur: bl, name: `Shadow ${j + 1}.${r + 1}`,
      })));
      out.push(k.shape(`sheet${j}`, band(lo[0], lo[1], hi[0], hi[1]), { smooth: true, fill: cols[j], stroke: lip(cols[j]), texture: params.tooth ?? 0.4, name: `Sheet ${j + 1}` }));
      if (SL && F > 1) {
        const ph = j * (SL.phase ?? 0.62), A = (SL.amp + (SL.grow ?? 0) * Math.abs(j - c)) * PX, m = SL.m ?? 1, every = SL.every ?? 10;
        for (const l of out.slice(-(shadows.length + 1))) {
          for (const [axis, d] of [["x", SL.dir[0]], ["y", SL.dir[1]]]) {
            const ks = []; for (let f = 0; f <= F; f += every) ks.push([f, k.round(l[axis] + d * A * (Math.sin((Math.PI * 2 * f * m) / F + ph) - Math.sin(ph)), 2), "linear"]);
            if (ks[ks.length - 1][0] !== F) ks.push([F, ks[0][1], "linear"]);
            (l.animate = l.animate || []).push(k.track(axis, ...ks));
          }
        }
      }
    };
    for (let j = 0; j < c; j++) drawSheet(j, [j, 0], [j + 1, ov], -1);
    for (let j = n - 1; j > c; j--) drawSheet(j, [j, -ov], [j + 1, 0], 1);
    drawSheet(c, [c, 0], [c + 1, 0], 0);
    return { out, E };
  };

  const layers = [];
  const first = scene();
  if (idx.length > 1) {
    // The glow: one smooth slate-ink band hugging the path (no independent blobs), under everything; it does not move.
    if (params.glow) {
      const mi = Math.min(Math.max(Math.floor(N / 2), a), b);
      const gw = (first.E[n][mi] - first.E[0][mi]) * (params.glowSpread ?? 1.7) / Math.max(0.2, growAt(mi));
      // glowInset: the glow stops this far inside the picture, so its blurred end has died before the edge and the edge stays the page black.
      const gi = (params.glowInset ?? 0) * PX, ga = Math.max(a, centre.findIndex((p) => p[0] >= gi && p[1] >= y0 + gi && p[0] <= W - gi && p[1] <= y0 + H - gi)), gb = (() => { let r = -1; centre.forEach((p, i) => { if (p[0] >= gi && p[1] >= y0 + gi && p[0] <= W - gi && p[1] <= y0 + H - gi) r = i; }); return Math.min(b, r); })();
      const L = Math.max(1, (gb - ga) * 0.32), sst = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); }, taper = (i) => Math.max(0.02, sst((i - ga) / L) * sst((gb - i) / L));
      const edgeG = (sgn) => { const o = []; for (let i = ga; i <= gb; i++) { const q = k.add(centre[i], k.mul(nrm[i], sgn * gw * 0.5 * growAt(i) * taper(i))); o.push([k.round(q[0], 1), k.round(q[1] - y0, 1)]); } return o; };
      if (gb - ga > 2) layers.push(k.shape("glow", [...edgeG(-1), ...edgeG(1).reverse()], { smooth: true, fill: params.glowColor ?? "#1A1C2B", opacity: params.glow, blur: (params.glowBlur ?? 230) * PX, name: "Glow" }));
    }
    layers.push(...first.out);
  }

  return k.project({
    width: W, height: H, background: ground, seed: params.seed ?? 5,
    look: { tonemap: "channels", shoulder: 0.4, dither: "still" },
    shots: [k.shot("art", F / FPS, layers, { name: "KOL paper" })],
  });
}
