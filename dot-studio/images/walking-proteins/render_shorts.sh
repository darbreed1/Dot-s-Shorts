#!/bin/sh
# render_shorts.sh - render WalkingShort1-5 at 4K one after another; if only the soundtrack step fails, redo it
cd "$(dirname "$0")/../.."
for n in 1 2 3 4 5; do
  out=out/walking-proteins-short$n-4K.mp4
  [ -f "$out" ] && continue
  node images/lib/render.mjs WalkingShort$n $out 2 > images/walking-proteins/render-short$n.log 2>&1
  if [ ! -f "$out" ] && [ -f "${out%.mp4}.picture.mp4" ]; then
    mv "${out%.mp4}.picture.mp4" "$out"
    node images/lib/render.mjs WalkingShort$n $out 2 --remux-only >> images/walking-proteins/render-short$n.log 2>&1
  fi
  echo "short $n: $([ -f "$out" ] && echo ok || echo FAILED)"
done
