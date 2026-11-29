// Still grounds for KOL's page, from ion's film engine (Vision): one frame of a procedural ground, on the page's black.
//   vision still tools/hero/grounds.mjs 0 --params tools/hero/reeds.params.json   (behind "the voice stays with you")
//   vision still tools/hero/grounds.mjs 0 --params tools/hero/bowl.params.json    (behind the last call)
// params: width, height, ground (the backdrop's fields), seed.
export default function build(lib, params) {
  const k = lib.with({ fps: 30, frames: 1, seed: params.seed ?? 3, width: params.width ?? 2400, height: params.height ?? 1200 });
  return k.project({
    seed: params.seed ?? 3,
    look: { tonemap: "channels", shoulder: 0.4, grain: { amount: 0.01, size: 1.2 }, dither: "still" },
    shots: [k.shot("ground", 1 / 30, [], { name: "A ground", backdrop: { type: "shader", screen: true, base: "#0A0A0B", ...params.ground } })],
  });
}
