// KOL's first-screen film, made from scratch with ion's film engine (Vision): KOL's mark (five bars, the middle one
// ion's "i" under its dot) as solid glass with light inside, turned a little toward the light, floating in front of
// reeded glass backlit in ion's blue. The camera holds still; only the light behind drifts and the four outer bars
// breathe, slowly (each once in the whole loop or once in half of it), so it reads as calm and loops without a seam.
//
//   vision still tools/hero/kol-glass.mjs 0,180,360 --params tools/hero/glass-wide.params.json
//   vision render tools/hero/kol-glass.mjs --params tools/hero/glass-wide.params.json
//
// params: width, height, cx, cy (the mark's middle, shares of the frame), unit (the bars' width, px), frames, seed.
export default function build(lib, params) {
  const fps = 30, frames = params.frames ?? 720;
  const k = lib.with({ fps, frames, seed: params.seed ?? 11, width: params.width ?? 1920, height: params.height ?? 1080 });
  const W = k.frame.width, H = k.frame.height;
  const u = params.unit ?? 62; // a bar's width
  const gap = u * 0.67, tall = u * 4.8; // the mark's own proportions (branding/build.py: 9.2 / 6.2 / 44)
  const cx = W * (params.cx ?? 0.36), cy = H * (params.cy ?? 0.46);
  const ratios = [0.4, 0.72, 1, 0.72, 0.4];

  // Glass with light inside: white for the bars, ion's blue for the dot.
  const glass = (light, intensity) => ({
    refraction: 0.5,
    dispersion: 0.25,
    highlight: 1.1,
    roughness: 0.18,
    reflection: 0.8,
    tint: 0.35,
    light: { color: light, intensity, rims: 0.9, lines: 0.7, face: 0.3, reach: 30, deep: 0.18 },
  });

  const bars = ratios.map((r, i) => {
    const h = tall * r;
    const x = cx + (i - 2) * (u + gap);
    const bar = k.rect(`bar${i}`, {
      x, y: cy, width: u, height: h, radius: u / 2,
      fill: i === 2 ? "#EEF3FF" : "#D9E4FF",
      depth: u * 0.9, bevel: 0.45, material: "glass",
      glass: glass("#F2F6FF", i === 2 ? 0.75 : 0.55),
      name: i === 2 ? "The i: ion's stroke, in glass" : `Bar ${i + 1}, in glass`,
    });
    if (i !== 2) {
      // Each outer bar breathes about its middle, once in the loop or once in half of it: slow, and seamless.
      const period = (i % 2 ? frames / 2 : frames) / fps;
      k.drift(bar, "scaleY", { from: 1, speed: 0, wave: { amp: 0.1, period, phase: i * 1.9 } });
    }
    return bar;
  });

  // ion's dot above the i: a rounded square turned 45°, side = a bar's width, its centre 1.24 widths above the i.
  const dotY = cy - tall / 2 - u * 1.24;
  const dot = k.rect("dot", {
    x: cx, y: dotY, width: u, height: u, radius: u * 0.118, rotateZ: 45,
    fill: "#3B82F6", depth: u * 0.9, bevel: 0.45, material: "glass",
    glass: { ...glass("#5B9BFF", 1.1), tint: 0.9 },
    halo: { color: "#3B82F6", radius: u * 1.1, intensity: 0.35, mode: "fill" },
    name: "ion's dot, lit blue",
  });

  return k.project({
    seed: params.seed ?? 11,
    uses: ["@ketzev/vision-styles"],
    look: {
      tonemap: "channels",
      shoulder: 0.4,
      bloom: { intensity: 0.25, threshold: 1.1, radius: 0.45 },
      vignette: { amount: 0.35 },
      grain: { amount: 0.012, size: 1.2 },
      dither: "still",
    },
    shots: [
      k.shot("kol", frames / fps, [...bars, dot], {
        name: "KOL's mark in glass, in front of reeded glass",
        // The light behind: reeded glass in one accent, ion's blue, drifting slowly.
        backdrop: { type: "shader", preset: "undertones", accent: "#2563EB", base: "#05060C", intensity: 1.5, softness: 1.3, scale: 0.75, texture: 0.9, speed: 0.2, angle: 18, seed: 7 },
        lights: { preset: "rim", backdrop: false, exposure: -0.6 },
        // Turned a little toward the light, held still.
        camera: { focalLength: 50, orbit: -12, tilt: 5 },
      }),
    ],
  });
}
