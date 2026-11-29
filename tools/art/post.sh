#!/bin/zsh
# Finishing for every KOL art piece: one monochrome grain plate over the whole picture (ground included, it also dithers the dark
# gradients), then the picture's edges faded to exactly the page black, then WebP.  Grain first, fade after, so the very edge is #0A0A0B.
#   tools/art/post.sh in.png out.webp [grain=14] [quality=80] [fadeTop=0] [fadeSide=0] [fadeBottom=0]
# fades are px (smoothstep).  Needs ffmpeg and python3 on PATH.
set -e
export PATH=/opt/homebrew/bin:$HOME/.local/bin:$PATH
IN=$1; OUT=$2; G=${3:-14}; Q=${4:-80}; FT=${5:-0}; FS=${6:-0}; FB=${7:-0}
DIM=$(ffmpeg -nostdin -i $IN 2>&1 | python3 -c "import re,sys;m=re.search(r'Video:.* (\d{2,5})x(\d{2,5})',sys.stdin.read());print(m.group(1),m.group(2))" || true)
W=${DIM%% *}; H=${DIM##* }
BG=0x0A0A0B
sm() { echo "pow(clip($1,0,1),2)*(3-2*clip($1,0,1))"; }
MASK="255"
[ $FS -gt 0 ] && MASK="$MASK*$(sm "min(X,$W-1-X)/$FS")"
[ $FT -gt 0 ] && MASK="$MASK*$(sm "Y/$FT")"
[ $FB -gt 0 ] && MASK="$MASK*$(sm "($H-1-Y)/$FB")"
ffmpeg -y -loglevel error -i $IN \
  -f lavfi -i "color=c=0x808080:s=${W}x${H},format=gray,noise=alls=${G}:allf=u,format=gbrp" \
  -f lavfi -i "color=c=black:s=${W}x${H},format=gray,geq=lum='$MASK'" \
  -f lavfi -i "color=c=${BG}:s=${W}x${H},format=gbrp" \
  -filter_complex "[0:v]format=gbrp[a];[a][1:v]blend=all_mode=grainmerge[g];[3:v][g][2:v]maskedmerge[o]" \
  -map "[o]" -frames:v 1 -c:v libwebp -quality $Q -compression_level 6 $OUT
ls -la $OUT
