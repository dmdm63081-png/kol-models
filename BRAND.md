# KOL · קול — brand sheet (in ION's family)

KOL is an ION product. Everything visual about it follows ION's own identity, as
it appears on ION's Hebrew site (ion.co.il) and in ION's app. This sheet is the
reference for the landing page, the desktop app, Android and iPhone.

Note: since the end of November 2026 ion.co.il serves ion's new front page (the same one as ionedit.com): a dark
page told as a film. That is the reference for KOL's site (section 3, "Site"). ion's app keeps its own kit ("App").

---

## 1. The mark

**KOL's mark is a five-bar voice waveform whose middle bar is ION's own "i":**
a rounded stroke with ION's small rotated-square dot above it. It says "voice"
and "ion" at once.

| Use | File | Notes |
| --- | --- | --- |
| App icon (full tile) | `docs/assets/kol-icon.svg` | ION's tile: flat `#1C1C1C`, white strokes, blue dot `#3B82F6`, a faint white edge (13 %) so it holds on dark taskbars |
| Mark on light | `docs/assets/kol-mark.svg` | ink `#1C1C1C`, dot `#2563EB` |
| Mark on dark | `docs/assets/kol-mark-on-dark.svg` | ink `#F5F5F7`, dot `#3B82F6` |
| ION logo | `docs/assets/ion-logo.svg`, `ion-logo-on-dark.svg` | for "מבית ion" only |

Geometry (100-unit box, `branding/build.py` in the app repo is the source):

- Bar heights relative to the tallest: `0.40 · 0.72 · 1.00 · 0.72 · 0.40`
  (the same ratios as the app's `WAVE_5`).
- On the tile: stroke 9.2, gap 6.2, tallest bar 44, bars centred at y = 55, so
  the dot rises above them as ION's dot rises above its letters.
- The dot: a square with side = stroke width, corner radius 11.8 % of its side,
  rotated 45°. Its centre sits 1.24 × stroke width above the middle bar's top.
  These are ION's logo proportions exactly.
- Tile: continuous-corner square (corner 22.4 %), flat `#1C1C1C` with a 1 %
  white hairline lit from the top (ION's "lit" edge). macOS: tile is 824/1024
  of the canvas with Apple's soft drop shadow.
- Tray / menu bar: the same silhouette filling the box, one colour (macOS
  template image). States: idle = the mark; transcribing = three of ION's dots;
  recording = ring + dot; warning = mark with a cut-out "!" badge.
- Minimum size: 16 px. Below 22 px use the tray (fitted) geometry.

Don't: add gradients or glow to the tile, recolour the bars, use more than one
blue element, rotate or outline the mark, put the mark on a blue tile.

## 2. Name and lockup

- Hebrew first: **קול**. Latin: **KOL** (capitals, as a product name in running
  text: "KOL מתמלל…").
- The lockup: mark (or app icon) · the name set in **Heebo 800**, tracking
  −0.03em · and under or beside it **מבית ion**, where "ion" is ION's drawn logo
  (never typed text), in ink with its blue dot. Frame the logo on its letters,
  as ION does (viewBox `-0.04 0.32 1.49 0.6`, overflow visible): the letters
  are 0.6em tall, the box sits on the text's baseline and the dot rises above. ION always writes itself lowercase: in running text write
  "ion" (not "ION") — "KOL מבית ion".
- The ION logo is drawn left-to-right even inside RTL text (it's an image, not
  letters). Give it `aria-label="ion"`.
- Clear space around the lockup: the height of the mark's dot × 2.

## 3. Colour (ION's tokens)

### Site, current (30 Nov 2026): ion's cut-paper page

The live page follows ion's own front page: a full-bleed cut-paper film on the first screen, ion's soft navy ground
(`#171829 → #141526 → #0d0d14`, hero and footer on `#0A0A0B`), ONE static coloured paper ribbon behind the whole page
(warm red, orange, amber, cream, light blue, blue, navy; shaped like a voice wave; made with Vision, sources in
`tools/art/`), text on dark glass plates that alternate sides, and real product pictures. Frosted glass is replaced by
solid plates on phones and under reduced motion. The blue-only description below is the previous version, kept for
reference.

### Site (ion's front page: dark, a film)

Only ion's own colours; every other colour comes from the film and the paper behind the page.

| Token | Value | Use |
| --- | --- | --- |
| ground | `#0A0A0B` | the page; under the paper: `#171829 → #141526 → #0D0D14` |
| ink | `#F5F5F7` | text, the light button |
| soft | `#B4B4B8` | secondary text on glass (4.5:1 over the brightest paper) |
| faint | `rgba(245,245,247,.42)` | labels, captions |
| line | `rgba(245,245,247,.12)` | the only hairline (top bar, footer) |
| surface | `linear-gradient(180deg, rgba(245,245,247,.06), rgba(245,245,247,.025))`, inset hairline `rgba(245,245,247,.075)`, lit top edge `rgba(255,255,255,.07)` | every card and panel; nothing blurred |
| blue | `#2563EB` (hover `#1D4ED8`) | one per region: the recommended card's edge and button |
| blue on dark | `#86AFFD` | small blue text, the eyebrow labels and focus rings |

The light: ion's black, lit only by ion's blues. The films and stills are made with ion's film engine (Vision,
`tools/hero`), all on the page's own black `#0A0A0B` so they have no edge: the ring of light `#1D4ED8 #3B82F6 #86AFFD`
with a breath of violet `#8B7CF6`; reeded glass in `#2563EB` behind the privacy claim; the ring again, wide, behind the
last call. Between them, soft pools of blue (13%) or violet (9%) where a section starts, on alternate sides.

The first screen: KOL's mark, flat as the brand draws it, inside a ring of light (`tools/hero/kol-ring.mjs`, a square
24 s loop: the ring's outline drifts, the four outer bars breathe once in the loop or once in half of it;
`tools/hero/loop.sh` makes the seamless loop). Beside the title on a wide screen, at the far side from where Hebrew
starts; above it on a phone. It plays at its own pace only while it's on screen, and stays a still picture when less
motion is asked for. The title in two weights (330 and 780, up to 140px, line height .92), the bold line lit faintly
blue at its end; a hairline, the line under it and the buttons.

Components: a top bar clear over the first screen that turns to glass once the page moves (a floating glass pill on a
phone); pill buttons (light `#F5F5F7` on ink, ghost with a 22% ring, blue for the one recommended action); each
section opens with a small blue label (ion's diamond before it) and a title straight on the black; cards (radius 16-20).

### Site, light (KOL's first site, before ion's new page)

Kept for reference: white page, ink `#1C1C1C`, panels `#FAFAFA` / `#F4F4F5`, dark band `#0A0A0B`.

### App (dark by default; ION's app kit)

| Token | Dark | Light |
| --- | --- | --- |
| page | `#0B0B0B` | `#F7F7F7` |
| inset / well | `#070707` | `#EFEFEF` |
| raised (cards) | `#141414` | `#FFFFFF` |
| raised hover | `#1A1A1A` | `#FAFAFA` |
| float (menus) | `#262626` | `#FFFFFF` |
| line | `rgba(255,255,255,.08)` | `rgba(10,10,10,.08)` |
| line strong | `rgba(255,255,255,.12)` | `rgba(10,10,10,.12)` |
| ink | `#F5F5F5` | `#0A0A0A` |
| ink-2 | `#A3A3A3` | `#525252` |
| ink-3 | `#8F8F8F` | `#6B6B6B` |
| accent (buttons) | `#2563EB` | `#2563EB` |
| accent ink (blue text) | `#86AFFD` | `#1D4ED8` |
| accent fill (small fills) | `#3B82F6` | `#2563EB` |
| accent tint | `rgba(37,99,235,.18)` | `rgba(37,99,235,.10)` |
| danger | `#F87171` | `#B91C1C` |
| ok | `#4ADE80` | `#15803D` |
| warn | `#FBBF24` | `#B45309` |

Shadows are black only and layered; surfaces get a 1 px inset hairline instead
of a border, and a 1 px top light (`inset 0 1px 0 rgba(255,255,255,.06)`).

## 4. Type

- **Inter** for Latin, **Heebo** for Hebrew, in one stack:
  `Inter, Heebo, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`.
  Both SIL OFL 1.1, self-hosted (`docs/assets/fonts`, with the licence files).
- Headlines are two lines: **a firm line** (650–900, tracking −0.045 to
  −0.055em) and **a soft line** under it (weight 200–400, ink at 42–55 %).
  Line height 0.9–1.04. Hero up to ~118 px, section titles `clamp(36px, 4.4vw, 64px)`.
- Body 16.5–18.5 px, line height 1.6, ink at 60 %.
- Section label ("kicker"): a 7 px blue rounded square + the label, 12.5 px,
  weight 650. (Latin labels in capitals with 0.12em tracking; Hebrew as is.)
- Hebrew reads small in Heebo: the small UI steps go up one pixel in Hebrew.

## 5. Shape, space, motion

- Radii: 4 · 6 · 8 · 10 · 12 · 16 · 20, pills 999. Section tiles 24–36.
- Page column 1240 px; gutters 40 / 24 / 16 px (desktop / tablet / phone).
- Sections 96–140 px apart on desktop, 72–88 px on a phone.
- Motion: ease `cubic-bezier(.16,1,.3,1)`; things rise 22–48 px and un-blur
  into place once; hover lifts −1 to −2 px; press scales to .98. Nothing moves
  with `prefers-reduced-motion`.
- Signature texture: ION's field of short strokes that turn toward a slowly
  wandering blue light (the hero and the closing band).

## 6. Components

- **Top bar**: a floating glass pill (58 px tall, radius 29, white 80 % +
  blur 20 px, 1 px ink 8 % ring, soft shadow), 14 px from the top. Logo at the
  start, links, then one blue pill button (40 px, `#2563EB`, white text).
- **Main button**: a solid ink pill (48–54 px), white text, an arrow that
  nudges toward the reading direction on hover. Secondary: a white/translucent
  pill with a 1 px ink 14 % ring.
- **Tiles**: `#FAFAFA` panels, radius 28, inset 1 px ink 6 % ring; white cards
  inside them with a soft lift shadow.
- **Dark band**: `#0A0A0B`, radius 36, inset from the page edges by 16 px, the
  stroke field faint inside, centred title + one button.
- **Footer**: the logo, a one-line description, link columns with capitalised
  12 px headings, a hairline, "© 2026 ion · נבנה בישראל", and the logo drawn
  huge and faint at the very bottom, cut by the page edge.

## 7. Voice

Short, plain Hebrew, second person plural ("מדברים", "לוחצים"). Two-beat
headlines: a statement and a soft continuation ("מדברים עברית. / והטקסט
מוקלד."). No exclamation marks, no hype words, numbers as digits.
