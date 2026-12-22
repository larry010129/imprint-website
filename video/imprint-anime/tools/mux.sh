#!/bin/sh
# tools/mux.sh FRAMES_DIR OUT.mp4 : music ducked under the voices, plus the frames from render.cjs
cd "$(dirname "$0")/.." || exit 1
ffmpeg -v error -y -framerate 30 -i "$1/f%04d.jpg" -i assets/audio/score.wav -i assets/audio/voice.wav -filter_complex "[2:a]aformat=channel_layouts=stereo,highpass=f=90,aecho=0.9:0.35:38|61:0.10|0.07,volume=5dB,asplit[v][k];[1:a]volume=-4dB[m];[m][k]sidechaincompress=threshold=0.03:ratio=5:attack=60:release=500[d];[d][v]amix=inputs=2:normalize=0:duration=first,volume=4.5dB,alimiter=limit=0.8:level=0[a];[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[p]" -map "[p]" -map "[a]" -ar 44100 -c:v libx264 -preset fast -crf 19 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -shortest "$2"
