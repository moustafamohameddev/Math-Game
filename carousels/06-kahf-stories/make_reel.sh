#!/bin/sh
# Joins slide_01..08.mp4 into reel.mp4 (1080x1920, 9:16) for posting as an Instagram Reel.
set -e
cd "$(dirname "$0")"
IN=""; F=""; i=0
for f in slide_0*.mp4; do IN="$IN -i $f"; F="$F[$i:v]"; i=$((i+1)); done
ffmpeg -loglevel error -y $IN -filter_complex "${F}concat=n=$i:v=1:a=0,pad=1080:1920:0:285:color=0xF3EEE2,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 18 -preset medium -movflags +faststart reel.mp4
