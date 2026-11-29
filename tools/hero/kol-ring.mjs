// KOL's first-screen film, made from scratch with ion's film engine (Vision): KOL's mark, flat as the brand draws it
// (five bars, the middle one ion's "i" under its blue dot), inside a ring of light in ion's blues, the shape a voice
// makes when it's heard. The ring's outline drifts slowly and the four outer bars breathe, each once in the loop or
// once in half of it. The ground is the page's own black (#0A0A0B) to the edges, so the page lays the square film
// anywhere and it has no edge.
//
//   vision still tools/hero/kol-ring.mjs 0,360 --params tools/hero/ring.params.json
//   vision render tools/hero/kol-ring.mjs --params tools/hero/ring.params.json
//
// Loop: the film runs `frames` (the loop) plus `tail` frames. The bars repeat exactly every `frames`; only the ring
// doesn't, so tools/hero/loop.sh fades the tail into the opening: what shows is frames tail..frames+tail-1, seamless.
//
// params: size (px a side), unit (a bar's width, px), frames (the loop), tail, seed.
export default function build(lib, params) {
  const fps = 30, frames = params.frames ?? 720, tail = params.tail ?? 60;
  const S = params.size ?? 1440;
  const k = lib.with({ fps, frames: frames + tail, seed: params.seed ?? 11, width: S, height: S });
  const u = params.unit ?? S * 0.034; // a bar's width
  const gap = u * 0.67, tall = u * 4.8; // the mark's own proportions (branding/build.py: 9.2 / 6.2 / 44)
  const cx = S / 2, cy = S / 2 + u * 0.62; // the mark's box (dot included) centred in the frame
  const ratios = [0.4, 0.72, 1, 0.72, 0.4];

  const bars = ratios.map((r, i) => {
    const bar = k.rect(`bar${i}`, {
      x: cx + (i - 2) * (u + gap), y: cy, width: u, height: tall * r, radius: u / 2,
      fill: "#F5F5F7",
      name: i === 2 ? "The i: ion's stroke" : `Bar ${i + 1}`,
    });
    if (i !== 2) {
      // Each outer bar breathes about its middle, once in the loop or once in half of it: slow, and it repeats.
      const period = (i % 2 ? frames / 2 : frames) / fps;
      k.drift(bar, "scaleY", { from: 1, speed: 0, wave: { amp: 0.09, period, phase: i * 1.9 } });
    }
    return bar;
  });

  // ion's dot above the i: a rounded square turned 45°, side = a bar's width, its centre 1.24 widths above the i;
  // ion's blue as it's drawn on dark, with a little of its light round it.
  const dot = k.rect("dot", {
    x: cx, y: cy - tall / 2 - u * 1.24, width: u, height: u, radius: u * 0.118, rotateZ: 45,
    fill: "#86AFFD",
    halo: { color: "#3B82F6", radius: u * 0.8, intensity: 0.45, mode: "fill" },
    name: "ion's dot",
  });

  return k.project({
    seed: params.seed ?? 11,
    look: {
      tonemap: "channels",
      shoulder: 0.4,
      bloom: { intensity: 0.22, threshold: 1.0, radius: 0.55 },
      grain: { amount: 0.008, size: 1.2 },
      dither: "still",
    },
    shots: [
      k.shot("kol", (frames + tail) / fps, [...bars, dot], {
        name: "KOL's mark inside a ring of light",
        // A bowl of light: on a dark ground, a glowing ring walking ion's blues with a breath of violet.
        backdrop: {
          type: "shader", preset: "halo", screen: true,
          colors: ["#1D4ED8", "#3B82F6", "#86AFFD", "#8B7CF6"], base: "#0A0A0B",
          scale: params.ring ?? 0.36, softness: 1, intensity: 1.3, texture: 0.4, speed: params.drift ?? 0.12, seed: 7,
        },
      }),
    ],
  });
}
