#!/bin/sh
# Joins yt_slide_01..07.mp4 into youtube_16x9.mp4 (1920x1080) for a normal YouTube upload.
set -e
cd "$(dirname "$0")"
IN=""; F=""; i=0
for f in yt_slide_0*.mp4; do IN="$IN -i $f"; F="$F[$i:v]"; i=$((i+1)); done
ffmpeg -loglevel error -y $IN -filter_complex "${F}concat=n=$i:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 16 -preset slow -movflags +faststart youtube_16x9.mp4
