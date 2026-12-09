#!/usr/bin/env bash
# Turn a raw gameplay recording into web-ready files for the site.
#
# Usage:
#   scripts/compress-video.sh <input> <output-name> [loop|trailer] [start] [duration]
#
# Examples:
#   scripts/compress-video.sh ~/Desktop/rec1.mov hero loop 00:00:05 12
#   scripts/compress-video.sh ~/Desktop/rec2.mov feature-1 loop 00:01:10 8
#   scripts/compress-video.sh ~/Desktop/trailer.mov trailer trailer
#
# Writes public/videos/<output-name>.mp4, .webm and .jpg (poster frame).
#   CRF=22 before the command raises quality (default: 28 for loops, 24 for trailers).
#   loop    – no audio, 720p max, small (for background + feature clips)
#   trailer – keeps audio, 1080p max, higher quality (click-to-play)
set -euo pipefail

if [[ $# -lt 2 ]]; then
  sed -n '2,15p' "$0"
  exit 1
fi

IN="$1"
NAME="$2"
MODE="${3:-loop}"
START="${4:-}"
DUR="${5:-}"

OUT_DIR="$(cd "$(dirname "$0")/.." && pwd)/public/videos"
mkdir -p "$OUT_DIR"

TRIM=()
[[ -n "$START" ]] && TRIM+=(-ss "$START")
[[ -n "$DUR" ]] && TRIM+=(-t "$DUR")

if [[ "$MODE" == "trailer" ]]; then
  MAX=1080; CRF_264=24; CRF_VP9=33; AUDIO_264=(-c:a aac -b:a 128k); AUDIO_VP9=(-c:a libopus -b:a 96k)
else
  MAX=720;  CRF_264=28; CRF_VP9=38; AUDIO_264=(-an); AUDIO_VP9=(-an)
fi
# Optional quality override, e.g.  CRF=22 scripts/compress-video.sh ...  (lower = better quality, bigger file)
if [[ -n "${CRF:-}" ]]; then CRF_264="$CRF"; CRF_VP9=$((CRF + 17)); fi

# Scale so the *shorter* side is at most $MAX (works for portrait and landscape), keep even dimensions.
SCALE="scale='if(gt(iw,ih),-2,min($MAX,iw))':'if(gt(iw,ih),min($MAX,ih),-2)',fps=30"

echo "→ $NAME.mp4 (H.264)"
ffmpeg -hide_banner -loglevel error -y ${TRIM[@]+"${TRIM[@]}"} -i "$IN" -vf "$SCALE" \
  -c:v libx264 -preset slow -crf "$CRF_264" -pix_fmt yuv420p -profile:v high \
  "${AUDIO_264[@]}" -movflags +faststart "$OUT_DIR/$NAME.mp4"

echo "→ $NAME.webm (VP9)"
ffmpeg -hide_banner -loglevel error -y ${TRIM[@]+"${TRIM[@]}"} -i "$IN" -vf "$SCALE" \
  -c:v libvpx-vp9 -crf "$CRF_VP9" -b:v 0 -row-mt 1 -deadline good -cpu-used 2 \
  "${AUDIO_VP9[@]}" "$OUT_DIR/$NAME.webm"

echo "→ $NAME.jpg (poster)"
ffmpeg -hide_banner -loglevel error -y -i "$OUT_DIR/$NAME.mp4" -vframes 1 -q:v 4 "$OUT_DIR/$NAME.jpg"

ls -lh "$OUT_DIR/$NAME".{mp4,webm,jpg} | awk '{print "  " $5 "\t" $9}'

# Cloudflare Pages rejects files over 25 MiB.
for f in "$OUT_DIR/$NAME".{mp4,webm}; do
  size=$(stat -f%z "$f" 2>/dev/null || stat -c%s "$f")
  if (( size > 25 * 1024 * 1024 )); then
    echo "⚠️  $(basename "$f") is over 25 MB — Cloudflare Pages will reject it. Trim it shorter or raise the CRF." >&2
  fi
done
