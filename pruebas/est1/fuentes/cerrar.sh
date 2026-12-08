#!/usr/bin/env bash
# Uso: bash cerrar.sh <E>  → render + audio + LUFS + loop + sha
set -e; E=$1; C=/home/claude/est1/$E/hf; cd $C
source /home/claude/impulso-video-engine/engine/hyperframes/.deps/env.sh 2>/dev/null || true
npx -y hyperframes@0.9.28 render -o /home/claude/est1/$E/raw.mp4 --crf 18 . 2>&1 | tail -2
cd /home/claude/est1/$E
ffmpeg -v error -y -i raw.mp4 -i hf/audio_mix.m4a -map 0:v -map 1:a -c copy -shortest ${E}_muestra.mp4
ffmpeg -nostats -i ${E}_muestra.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
ffprobe -v error -show_entries format=duration -of csv=p=0 ${E}_muestra.mp4
python3 -I /home/claude/impulso-video-engine/engine/sonido/loop_verificar.py ${E}_muestra.mp4 2>&1 | tail -4
sha256sum ${E}_muestra.mp4; du -h ${E}_muestra.mp4
