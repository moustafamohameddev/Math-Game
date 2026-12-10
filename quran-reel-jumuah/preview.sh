#!/bin/bash
# Fast preview loop (skill §2b): render a time range at low fps and tile it into one contact sheet.
# usage: ./preview.sh FROM TO [STEP]
cd "$(dirname "$0")"; F=$1; T=$2; S=${3:-1}
ts=$(python3 -c "import numpy as n;print(','.join(f'{x:.2f}' for x in n.arange($F,$T+1e-6,$S)))")
rm -rf build/preview; NODE_PATH=$(npm root -g) node render.js --only "$ts" >/dev/null || exit 1
ffmpeg -v error -y -pattern_type glob -i 'build/preview/t_*.jpg' -vf "scale=216:384,drawtext=text='%{metadata\:lavf.image2dec.source_basename}':x=4:y=4:fontcolor=white:fontsize=12:box=1:boxcolor=black@0.5,tile=6x$(( ( $(echo $ts | tr ',' '\n' | wc -l) + 5 ) / 6 ))" -frames:v 1 "build/sheet_${F}-${T}.jpg" 2>&1 | tail -2
echo "build/sheet_${F}-${T}.jpg"
