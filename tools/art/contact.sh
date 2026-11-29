#!/bin/zsh
# Contact sheet of the finals on the page black: tools/art/contact.sh <out.png>   (posters stand in for the films)
set -e
export PATH=/opt/homebrew/bin:$HOME/.local/bin:$PATH
O=${0:A:h:h:h}/docs/assets/art; OUT=$1
ffmpeg -y -loglevel error \
 -f lavfi -i "color=c=0x0A0A0B:s=2000x1120" \
 -i $O/ribbon-desk.webp -i $O/ribbon-phone.webp -i $O/hero-desk-poster.webp -i $O/hero-phone-poster.webp -i $O/cta-desk.webp -i $O/privacy-desk.webp \
 -filter_complex "[1]scale=-1:1040[a];[2]scale=-1:1040[b];[3]scale=1000:-1[c];[4]scale=-1:520[d];[5]scale=700:-1[e];[6]scale=700:-1[f];\
[0][a]overlay=40:40[x1];[x1][b]overlay=300:40[x2];[x2][c]overlay=420:40[x3];[x3][d]overlay=1440:40[x4];[x4][e]overlay=420:600[x5];[x5][f]overlay=1140:600[x6]" \
 -map "[x6]" -frames:v 1 $OUT
