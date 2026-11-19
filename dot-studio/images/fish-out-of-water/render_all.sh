#!/bin/sh
# render_all.sh - FishLongform at 1080p, then FishShort1-7 at 4K, one after another; if only the soundtrack step
# fails, redo it from the picture file.
cd "$(dirname "$0")/../.."
run() { # comp out scale
  [ -f "$2" ] && return
  node images/lib/render.mjs $1 $2 $3 > images/fish-out-of-water/render-$1.log 2>&1
  if [ ! -f "$2" ] && [ -f "${2%.mp4}.picture.mp4" ]; then
    mv "${2%.mp4}.picture.mp4" "$2"
    node images/lib/render.mjs $1 $2 $3 --remux-only >> images/fish-out-of-water/render-$1.log 2>&1
  fi
  echo "$1: $([ -f "$2" ] && echo ok || echo FAILED)"
}
run FishLongform out/fish-out-of-water-longform-1080p.mp4 1
for n in 1 2 3 4 5 6 7; do run FishShort$n out/fish-out-of-water-short$n-4K.mp4 2; done
