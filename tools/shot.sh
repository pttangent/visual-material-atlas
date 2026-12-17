#!/bin/bash
# Memory-safe screenshot runner: at most 2 headless browsers at once (VM has ~1 GB free).
# Usage: tools/shot.sh <same args as shot.cjs>   (run from v3/)
D="$(cd "$(dirname "$0")/.." && pwd)"
export NODE_PATH="$HOME/workspace/.shot/node_modules"
while true; do
  for L in 1 2; do
    exec 9>"$D/.shotlock$L"
    if flock -n 9; then timeout 1200 node "$D/shot.cjs" "$@"; rc=$?; flock -u 9; exit $rc; fi
    exec 9>&-
  done
  sleep 4
done
