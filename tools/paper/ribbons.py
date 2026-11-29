#!/usr/bin/env python3
"""KOL's long paper backdrop: a river of cut-paper ribbons down the whole page, in the colours of ion's films.

Each band is a sheet of paper laid on the one before it, with its soft shadow on it and a lit edge; the river winds
down from under the first screen, keeps to the side away from the words (the page is right-to-left, so the left), and
in a few places swells and narrows in rhythm like a voice's level, KOL's own touch. One long picture, as tall as the page, drawn as SVG
and rendered with rsvg-convert, then saved as WebP with ffmpeg.

    python3 tools/paper/ribbons.py            # writes docs/assets/paper/paper-desk-0..9.webp and paper-phone-0..11.webp
"""
import math
import random
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs" / "assets" / "paper"
TMP = Path(__file__).resolve().parent / "build"
FFMPEG = str(Path.home() / ".local" / "bin" / "ffmpeg")

# The film's sheets, outer to inner: deep red, red, orange, amber, cream, light blue, blue, ion blue.
BANDS = ["#9d2f22", "#c8442c", "#e0702e", "#eda23c", "#efe2c6", "#a7c6ea", "#5b8ee0", "#2c5bd0"]
GROUND = [("0", "#171829"), ("0.5", "#141526"), ("1", "#0d0d14")]


def catmull(points, steps=40):
    """A smooth line through the points (centripetal enough for gentle routes)."""
    pts = [points[0]] + points + [points[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for s in range(steps):
            t = s / steps
            t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, y))
    out.append(points[-1])
    return out


def resample(line, step):
    """Points every `step` px along the line."""
    out = [line[0]]
    acc = 0.0
    for a, b in zip(line, line[1:]):
        d = math.dist(a, b)
        while acc + d >= step and d > 0:
            t = (step - acc) / d
            a = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            out.append(a)
            d = math.dist(a, b)
            acc = 0.0
        acc += d
    out.append(line[-1])
    return out


def normals(line, k=8):
    """Unit normals from the tangent averaged over a few points either side, so the edges stay smooth."""
    out = []
    for i in range(len(line)):
        a = line[max(0, i - k)]
        b = line[min(len(line) - 1, i + k)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        out.append((-dy / l, dx / l))
    return out


def smooth(vals, k=6):
    out = []
    for i in range(len(vals)):
        lo, hi = max(0, i - k), min(len(vals), i + k + 1)
        out.append(sum(vals[lo:hi]) / (hi - lo))
    return out


def swell(line, waves):
    """KOL's touch: where a `wave` says, the river swells and narrows in rhythm, like a voice's level, inside an envelope
    that rises, peaks and falls. A width change, never a bend, so no sheet folds over itself."""
    out = []
    for p in line:
        m = 1.0
        for (y0, y1, amount, period) in waves:
            if y0 <= p[1] <= y1:
                u = (p[1] - y0) / (y1 - y0)
                env = math.sin(math.pi * u) ** 1.5 * (0.8 + 0.2 * math.sin(9 * u + 1))
                m += amount * env * math.sin(math.pi * (p[1] - y0) / period) ** 2
        out.append(m)
    return smooth(out, 2)


def poly(pts):
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + " Z"


def river(route, width, waves, W, H, scale, seed, shadow, edge):
    """The SVG of one long picture."""
    random.seed(seed)
    line = resample(catmull(route), 4)
    nrm = normals(line)
    level = swell(line, waves)
    n = len(BANDS)
    # Each band's width changes slowly along the river, as sheets cut by hand.
    widths = []
    for k in range(n):
        ph, fr = random.uniform(0, 6.28), random.uniform(0.0016, 0.0032)
        base = width / n
        widths.append(smooth([base * (0.82 + 0.36 * (0.5 + 0.5 * math.sin(ph + fr * p[1]))) for p in line], 10))
    widths = [[w * level[i] for i, w in enumerate(ws)] for ws in widths]
    totals = [sum(widths[k][i] for k in range(n)) for i in range(len(line))]
    defs = [
        '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' + "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in GROUND) + "</linearGradient>",
        # A sheet's shadow on the one under it: soft, offset down and toward the river's outside.
        f'<filter id="s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="{shadow[0]}"/>'
        f'<feOffset dx="{shadow[1]}" dy="{shadow[2]}" result="b"/><feComponentTransfer><feFuncA type="linear" slope="{shadow[3]}"/></feComponentTransfer>'
        '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
        # The whole river's shadow on the ground.
        f'<filter id="d" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="{shadow[0] * 3}"/></filter>',
        # Paper grain.
        '<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/>'
        '<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0"/></filter>',
        # A sheet is lit from above: a little lighter on its leading edge, darker on its trailing one.
        '<linearGradient id="lit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".10"/></linearGradient>',
    ]
    body = [f'<rect width="{W}" height="{H}" fill="url(#g)"/>']
    # Outline of the whole river for its ground shadow.
    left = [(p[0] - nv[0] * t / 2, p[1] - nv[1] * t / 2) for p, nv, t in zip(line, nrm, totals)]
    right = [(p[0] + nv[0] * t / 2, p[1] + nv[1] * t / 2) for p, nv, t in zip(line, nrm, totals)]
    body.append(f'<path d="{poly(left + right[::-1])}" fill="#000" opacity=".45" filter="url(#d)" transform="translate(0 {shadow[2] * 2})"/>')
    # Bands, from the inside (blue) out to the red, each laid over the one before with its shadow on it.
    for k in reversed(range(n)):
        a_off = [-t / 2 + sum(widths[j][i] for j in range(k)) for i, t in enumerate(totals)]
        b_off = [a + widths[k][i] for i, a in enumerate(a_off)]
        ea = [(p[0] + nv[0] * o, p[1] + nv[1] * o) for p, nv, o in zip(line, nrm, a_off)]
        eb = [(p[0] + nv[0] * o, p[1] + nv[1] * o) for p, nv, o in zip(line, nrm, b_off)]
        d = poly(ea + eb[::-1])
        body.append(f'<path d="{d}" fill="{BANDS[k]}" filter="url(#s)"/>')
        body.append(f'<path d="{d}" fill="url(#lit)" opacity=".9"/>')
        # The sheet's cut edge catches the light.
        body.append('<path d="M' + " L".join(f"{x:.1f},{y:.1f}" for x, y in ea) + f'" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="{edge}"/>')
    body.append(f'<rect width="{W}" height="{H}" filter="url(#n)" opacity=".9"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{int(W * scale)}" height="{int(H * scale)}" viewBox="0 0 {W} {H}">'
            f'<defs>{"".join(defs)}</defs>{"".join(body)}</svg>')


def render(name, svg, tiles, quality=80):
    """The long picture as `tiles` equal slices, top to bottom (name-0.webp ...): the page shows each as it comes on
    screen, so the browser never decodes one picture the page's whole height."""
    TMP.mkdir(exist_ok=True)
    s, p = TMP / f"{name}.svg", TMP / f"{name}.png"
    s.write_text(svg)
    subprocess.run(["rsvg-convert", str(s), "-o", str(p)], check=True)
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob(f"{name}*.webp"):
        old.unlink()
    w, h = (int(v) for v in subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(p)], check=True, capture_output=True, text=True).stdout.split()[-3::2])
    th = h // tiles
    total = 0
    for i in range(tiles):
        out = OUT / f"{name}-{i}.webp"
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", str(p), "-vf", f"crop={w}:{th}:0:{i * th}", "-c:v", "libwebp", "-quality", str(quality), "-compression_level", "6", str(out)], check=True)
        total += out.stat().st_size
    print(name, f"{tiles} tiles of {w}x{th},", total // 1024, "KB")


# Desktop: drawn for the page at 1440 wide (7050 tall), words on the right; the river keeps left of them, crosses
# under the glass where the page is all glass, and swells with a voice's rhythm in the gaps between sections.
DESK_W, DESK_H = 1440, 7050
DESK_ROUTE = [(250, 780), (360, 1000), (560, 1380), (420, 1820), (160, 2240), (360, 2700), (640, 3050), (420, 3500),
              (180, 3900), (300, 4350), (620, 4700), (520, 5150), (220, 5560), (360, 6050), (820, 6450), (1180, 6800), (1500, 7080)]
DESK_WAVES = [(1660, 2080, 0.55, 70), (3700, 4020, 0.5, 64), (5400, 5700, 0.55, 68)]

# Phone: 390 wide; everything there is full-width glass, so the river weaves across and ripples between sections.
PHONE_W, PHONE_H = 390, 8940
PHONE_ROUTE = [(120, 640), (250, 1200), (100, 1900), (200, 2330), (290, 2900), (110, 3600), (270, 4300), (200, 4700),
               (110, 5300), (270, 6100), (190, 7050), (100, 7600), (300, 8400), (440, 8980)]
PHONE_WAVES = [(2180, 2440, 0.55, 40), (4560, 4820, 0.5, 38), (6960, 7200, 0.55, 40)]

if __name__ == "__main__":
    # 1x on a desktop (a 2x screen still looks right: it's soft paper), 1.5x on a phone.
    render("paper-desk", river(DESK_ROUTE, 300, DESK_WAVES, DESK_W, DESK_H, 1.0, 11, (7, -5, 9, 0.55), 1.5), 10)
    render("paper-phone", river(PHONE_ROUTE, 150, PHONE_WAVES, PHONE_W, PHONE_H, 1.5, 12, (4, -3, 5, 0.55), 1), 12)
