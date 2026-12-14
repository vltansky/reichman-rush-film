#!/usr/bin/env bash
set -euo pipefail
picture=${1:-build/picture.mp4}
destination=${2:-build}
mkdir -p "$destination"
master="$destination/Astra-Tools.mp4"
preview="$destination/Astra-Tools-Preview.mp4"
ffmpeg -hide_banner -loglevel error -y -i "$picture" -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart -metadata title="Recreating Reichman with Astra" -metadata comment="Campus model study. Original music. Marc Rich library 8088 by Yaakov, CC0 via Wikimedia Commons. Salamander Grand Piano by Alexander Holm, CC BY 3.0." "$master"
ffmpeg -hide_banner -loglevel error -y -i "$master" -vf scale=1920:810:flags=lanczos -pix_fmt yuv420p -c:v libx264 -preset fast -crf 19 -maxrate 11M -bufsize 20M -threads 8 -c:a copy -movflags +faststart "$preview"
for path in "$preview" "$master"; do
 ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,channels,sample_rate -of compact "$path"
 test "$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$path")" = 720
 ffmpeg -hide_banner -loglevel error -xerror -i "$path" -f null -
done
