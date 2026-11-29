#!/bin/zsh
# Finishing for the hero film: a STATIC monochrome grain plate (the same on every frame, so x264 can skip it) over the whole picture,
# then the four edges faded to exactly the page black, then x264 (BT.709, yuv420p) and a WebP poster from the first frame.
#   tools/art/film.sh master.mp4 out.mp4 poster.webp [grain=10] [crf=26] [fadeTop=0] [fadeSide=0] [fadeBottom=0] [poster quality=82]
set -e
export PATH=/opt/homebrew/bin:$HOME/.local/bin:$PATH
IN=$1; OUT=$2; POSTER=$3; G=${4:-10}; CRF=${5:-26}; FT=${6:-0}; FS=${7:-0}; FB=${8:-0}; PQ=${9:-82}
DIM=$(ffmpeg -nostdin -i $IN 2>&1 | python3 -c "import re,sys;m=re.search(r'Video:.* (\d{2,5})x(\d{2,5})',sys.stdin.read());print(m.group(1),m.group(2))")
W=${DIM%% *}; H=${DIM##* }
NF=$(ffmpeg -nostdin -i $IN -map 0:v:0 -c copy -f null - 2>&1 | python3 -c "import re,sys;print(re.findall(r'frame=\s*(\d+)',sys.stdin.read())[-1])")
BG=0x0A0A0B
sm() { echo "pow(clip($1,0,1),2)*(3-2*clip($1,0,1))"; }
MASK="255"
[ $FS -gt 0 ] && MASK="$MASK*$(sm "min(X,$W-1-X)/$FS")"
[ $FT -gt 0 ] && MASK="$MASK*$(sm "Y/$FT")"
[ $FB -gt 0 ] && MASK="$MASK*$(sm "($H-1-Y)/$FB")"
T=$(mktemp -d)
ffmpeg -y -loglevel error -f lavfi -i "color=c=0x808080:s=${W}x${H},format=gray,noise=alls=${G}:allf=u,format=gbrp" -frames:v 1 $T/grain.png
ffmpeg -y -loglevel error -f lavfi -i "color=c=black:s=${W}x${H},format=gray,geq=lum='$MASK'" -frames:v 1 $T/mask.png
FC="[0:v]format=gbrp[a];[a][1:v]blend=all_mode=grainmerge[g];[3:v][g][2:v]maskedmerge,format=yuv420p[o]"
ffmpeg -y -loglevel error -i $IN -loop 1 -i $T/grain.png -loop 1 -i $T/mask.png -f lavfi -i "color=c=${BG}:s=${W}x${H},format=gbrp" \
  -filter_complex "$FC" -map "[o]" -an -frames:v $NF -c:v libx264 -preset slower -crf $CRF -profile:v high -x264-params aq-mode=3 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart $OUT
ffmpeg -y -loglevel error -i $IN -loop 1 -i $T/grain.png -loop 1 -i $T/mask.png -f lavfi -i "color=c=${BG}:s=${W}x${H},format=gbrp" \
  -filter_complex "[0:v]select=eq(n\,0),format=gbrp[a];[a][1:v]blend=all_mode=grainmerge[g];[3:v][g][2:v]maskedmerge[o]" -map "[o]" -frames:v 1 -c:v libwebp -quality $PQ -compression_level 6 $POSTER
rm -rf $T; ls -la $OUT $POSTER
