#!/usr/bin/env bash
# Makes the companion's voice files (public/audio/voice/*.mp3) from
# scripts/voice-lines.txt, using Microsoft Edge's online voices (edge-tts).
# Usage: npm run voice            -> every line
#        npm run voice -- welcome -> only the line named "welcome"
set -euo pipefail

VOICE="en-US-AnaNeural" # a young girl's voice
RATE="-10%"             # a little slower, calmer for children

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LINES="$ROOT/scripts/voice-lines.txt"
OUT="$ROOT/public/audio/voice"
VENV="$ROOT/scripts/.tts-venv"

# First time only: a small private Python setup with edge-tts in it
if [ ! -x "$VENV/bin/edge-tts" ]; then
  echo "Installing edge-tts (first time only)..."
  python3 -m venv "$VENV"
  "$VENV/bin/pip" install --quiet edge-tts
fi

mkdir -p "$OUT"
only="${1:-}"
while IFS='|' read -r name text; do
  [[ -z "$name" || "$name" == \#* ]] && continue # skip empty lines and comments
  [[ -n "$only" && "$name" != "$only" ]] && continue
  echo "  $name.mp3  <-  $text"
  "$VENV/bin/edge-tts" --voice "$VOICE" --rate="$RATE" --text "$text" --write-media "$OUT/$name.mp3" >/dev/null
done < "$LINES"
echo "Done: $OUT"
