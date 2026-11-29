#!/bin/zsh
# Renders a page-long ribbon in tiles (Vision keeps every shape under ~4096 px, so a tile is 2000 px tall) and stitches them.
#   VISION_DIR=<packages/vision> tools/art/ribbon.sh <params.json> <out.webp> [quality]
# params.json is kol-ribbon.mjs's (width, pageH, route, gap ...); height and y0 are set here.
set -e
HERE=${0:A:h}; SITE=${HERE:h:h}
P=$1; OUT=$2; Q=${3:-82}; TILE=2000
W=$(python3 -c "import json;print(json.load(open('$P'))['width'])")
PH=$(python3 -c "import json;print(json.load(open('$P'))['pageH'])")
T=$(mktemp -d); n=0; ins=(); y=0
while [ $y -lt $PH ]; do
  h=$(( PH - y < TILE ? PH - y : TILE ))
  python3 -c "import json;p=json.load(open('$P'));p['y0']=$y;p['height']=$h;json.dump(p,open('$T/p$n.json','w'))"
  sh $SITE/tools/hero/run.sh still $HERE/kol-ribbon.mjs 0 --params $T/p$n.json --out $T/t$n >/dev/null
  ins+=(-i $T/t$n/frame-00000.png); y=$((y+h)); n=$((n+1))
done
ffmpeg -y -loglevel error $ins -filter_complex "vstack=inputs=$n" -c:v libwebp -quality $Q -compression_level 6 $OUT
rm -rf $T; ls -la $OUT
