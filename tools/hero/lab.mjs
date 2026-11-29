export default function build(lib, params) {
  const p = base(lib, params);
  const s = p.shots[0];
  if (params.bd) s.backdrop = { ...s.backdrop, ...params.bd };
  if (params.lights === null) delete s.lights; else if (params.lights) s.lights = { ...s.lights, ...params.lights };
  if (params.camera) s.camera = { ...s.camera, ...params.camera };
  if (params.look) p.look = { ...p.look, ...params.look };
  for (const l of s.layers) {
    const dot = l.id === "dot";
    if (params.flat) { delete l.depth; delete l.bevel; delete l.material; delete l.glass; l.fill = dot ? "#3B82F6" : "#F5F5F7"; if (dot && params.flatHalo) l.halo = params.flatHalo; else if (!dot) delete l.halo; continue; }
    const o = dot ? params.dot : params.bar;
    if (o) { const { light, fill, bevel, ...g } = o; l.glass = { ...l.glass, ...g, light: { ...l.glass.light, ...(light || {}) } }; if (fill) l.fill = fill; if (bevel != null) l.bevel = bevel; }
  }
  return p;
}
