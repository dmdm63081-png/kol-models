#!/bin/zsh
# Renders the page-long ribbon in tiles (Vision keeps every shape under ~4096 px: a tile is 2000 px tall), stitches them, grains and encodes.
#   VISION_DIR=<packages/vision> tools/art/ribbon.sh <params.json> <out.webp> [quality=80] [grain=14]
# params.json is kol-paper.mjs's (width, pageH, route, unit ...); height and y0 are set here.
set -e
HERE=${0:A:h}; SITE=${HERE:h:h}
P=$1; OUT=$2; Q=${3:-80}; G=${4:-14}; TILE=2000
PH=$(python3 -c "import json;print(json.load(open('$P'))['pageH'])")
T=$(mktemp -d); n=0; ins=(); y=0
while [ $y -lt $PH ]; do
  h=$(( PH - y < TILE ? PH - y : TILE ))
  python3 -c "import json;p=json.load(open('$P'));p['y0']=$y;p['height']=$h;json.dump(p,open('$T/p$n.json','w'))"
  W=$(python3 -c "import json;print(json.load(open('$P'))['width'])")
  # A tile the ribbon has already left is only the page ground: the engine refuses an empty scene, so draw it flat.
  if ! sh $SITE/tools/hero/run.sh still $HERE/kol-paper.mjs 0 --params $T/p$n.json --out $T/t$n >/dev/null 2>&1; then
    mkdir -p $T/t$n; ffmpeg -y -loglevel error -f lavfi -i "color=c=0x0A0A0B:s=${W}x${h}" -frames:v 1 $T/t$n/frame-00000.png
  fi
  ins+=(-i $T/t$n/frame-00000.png); y=$((y+h)); n=$((n+1))
done
ffmpeg -y -loglevel error $ins -filter_complex "vstack=inputs=$n" $T/full.png
[ -n "$KEEP_SRC" ] && cp $T/full.png $KEEP_SRC
$HERE/post.sh $T/full.png $OUT $G $Q
rm -rf $T
