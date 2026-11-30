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
    mkdir -p $T/t$n; ffmpeg -y -loglevel error -f lavfi -i "color=c=0x0D0D14:s=${W}x${h}" -frames:v 1 $T/t$n/frame-00000.png
  fi
  ins+=(-i $T/t$n/frame-00000.png); y=$((y+h)); n=$((n+1))
done
ffmpeg -y -loglevel error $ins -filter_complex "vstack=inputs=$n" $T/full.png
[ -n "$KEEP_SRC" ] && cp $T/full.png $KEEP_SRC
# The art is drawn on the darkest ground (#0D0D14). Lift that ground to ion's page gradient (#171829 -> #141526 -> #0D0D14, top to
# bottom, the same box the picture is stretched over) without touching the sheets: out = max(art, G(y) * min(1, art / G0)), per
# channel, so a shadow on the ground stays a shadow and a sheet stays itself.
FH=$(python3 -c "from struct import unpack;d=open('$T/full.png','rb').read(32);print(unpack('>II',d[16:24])[1])")
EXPR=$(python3 - <<PY
H=$FH
stops=[(0,(23,24,41)),(0.5,(20,21,38)),(1,(13,13,20))]
g0=(13,13,20)
out=[]
for c,name in enumerate("rgb"):
    t="(Y/%d)"%H
    G="if(lt(%s,0.5),%d+(%d-%d)*%s/0.5,%d+(%d-%d)*(%s-0.5)/0.5)"%(t,stops[0][1][c],stops[1][1][c],stops[0][1][c],t,stops[1][1][c],stops[2][1][c],stops[1][1][c],t)
    out.append("%s='max(%s(X,Y),(%s)*min(1,%s(X,Y)/%d))'"%(name,name,G,name,g0[c]))
print(":".join(out))
PY
)
ffmpeg -y -loglevel error -i $T/full.png -vf "format=gbrp,geq=$EXPR,format=rgb24" $T/lift.png
$HERE/post.sh $T/lift.png $OUT $G $Q
rm -rf $T
