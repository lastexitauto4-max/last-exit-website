#!/usr/bin/env bash
# ----------------------------------------------------------
# Converts your Google Flow downloads into scroll-scrub-ready MP4s.
#
# Why: normal MP4s only have a keyframe every few seconds, so jumping
# to a random frame while scrolling stutters. This re-encodes every
# frame as a keyframe (-g 1), strips audio, and adds faststart.
#
# Usage:
#   bash tools/prepare-videos.sh ~/Downloads/flow-wash.mp4 01-wash
#   bash tools/prepare-videos.sh ~/Downloads/flow-foam.mp4 02-foam
#   ... names: 01-wash 02-foam 03-correction 04-ceramic 05-interior 06-reveal
#
# Needs ffmpeg  (brew install ffmpeg)
# ----------------------------------------------------------
set -euo pipefail
IN="$1"; NAME="$2"
OUT_DIR="$(cd "$(dirname "$0")/.." && pwd)/videos"

ffmpeg -y -i "$IN" -an \
  -vf "scale='min(1920,iw)':-2,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 23 -g 1 -keyint_min 1 -sc_threshold 0 \
  -movflags +faststart \
  "$OUT_DIR/$NAME.mp4"

echo "✓ wrote $OUT_DIR/$NAME.mp4 ($(du -h "$OUT_DIR/$NAME.mp4" | cut -f1))"
