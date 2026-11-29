#!/bin/zsh
# Turns the rendered master of kol-ring.mjs into the page's seamless loop and its poster.
#   tools/hero/loop.sh [master.mp4]   (default tools/hero/build/film/ring-master.mp4)
# The master runs LOOP + TAIL frames; the bars repeat every LOOP frames, the ring doesn't. So the film shown is frames
# TAIL..LOOP+TAIL-1, its last TAIL frames fading into frames 0..TAIL-1: where it wraps (frame LOOP+TAIL-1 → TAIL) the
# picture runs on as it was rendered.
set -e
cd "${0:A:h}/../.."
FF=${FFMPEG:-ffmpeg}
M=${1:-tools/hero/build/film/ring-master.mp4}
A=docs/assets/hero
LOOP=720 TAIL=240 FPS=30
off=$(( (LOOP - TAIL) / (FPS * 1.0) ))
fade=$(( TAIL / (FPS * 1.0) ))
enc() { # size, crf, out
  $FF -y -loglevel error -i "$M" -an -filter_complex "[0:v]fps=${FPS},split[a][b];\
[a]trim=start_frame=${TAIL},setpts=PTS-STARTPTS,fps=${FPS}[A];\
[b]trim=end_frame=${TAIL},setpts=PTS-STARTPTS,fps=${FPS}[B];\
[A][B]xfade=transition=fade:duration=${fade}:offset=${off},scale=${1}:${1}:flags=lanczos,format=yuv420p[o]" \
    -map "[o]" -c:v libx264 -preset slower -crf "$2" -tune film -profile:v high -x264-params aq-mode=3 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart "$A/$3.mp4"
  $FF -y -loglevel error -i "$A/$3.mp4" -frames:v 1 -c:v libwebp -quality 90 "$A/$3.webp"
}
enc 1440 20 kol-ring
enc 1080 21 kol-ring-sm
ls -la $A
