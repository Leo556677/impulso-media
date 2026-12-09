#!/usr/bin/env bash
# Render final de una muestra EST-1: hyperframes crf 18, empalma audio exacto, mide LUFS/pico, loop y sha. Uso: bash cerrar.sh <E>
set -e; E=$1; D=/home/claude/est1/$E; HF=$D/hf; R=/home/claude/impulso-video-engine
source $R/engine/hyperframes/.deps/env.sh
cd $HF && npx -y hyperframes@0.9.28 render -o $D/mudo.mp4 --crf 18 2>&1 | tail -2
T=$(python3 -c "import json;print(json.load(open('$D/audio.json'))['total'])")
ffmpeg -v error -y -i $D/mudo.mp4 -i $HF/audio_mix.m4a -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t $T $D/${E}_muestra.mp4
ffmpeg -hide_banner -i $D/${E}_muestra.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
python3 -I $R/engine/sonido/loop_verificar.py $D/${E}_muestra.mp4 | tail -4
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/${E}_muestra.mp4
sha256sum $D/${E}_muestra.mp4
