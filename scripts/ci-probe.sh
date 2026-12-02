#!/usr/bin/env bash
set -u
probe() {
  local label=$1; shift
  local start=$(date +%s%N)
  "$@" > "/tmp/probe-$label.log" 2>&1
  local rc=$?
  echo "PROBE $label rc=$rc ms=$(( ($(date +%s%N)-start)/1000000 ))"
  grep -E 'Bundled|Tests:|Time:|^ *[0-9]+ (pass|fail)|Ran ' "/tmp/probe-$label.log" | head -4
  return 0
}
case "$1" in
  typecheck)
    probe tsc-1 bunx tsc --noEmit
    probe tsc-2 bunx tsc --noEmit
    probe tsgo-1 bunx -p @typescript/native-preview@7.0.0-dev.20260707.2 tsgo --noEmit
    probe tsgo-2 bunx -p @typescript/native-preview@7.0.0-dev.20260707.2 tsgo --noEmit
    tail -20 /tmp/probe-tsgo-2.log
    ;;
  logic)
    T="./src/domain ./src/content ./src/application ./lint-rules/rules.test.ts"
    probe logic-serial-1 bun test $T
    probe logic-par4-1 bun test $T --parallel=4 --no-isolate
    probe logic-serial-2 bun test $T
    probe logic-par4-2 bun test $T --parallel=4 --no-isolate
    probe logic-par2-1 bun test $T --parallel=2 --no-isolate
    ;;
  screens)
    probe screens-w4-cold bunx jest --maxWorkers=4
    probe screens-w2-warm bunx jest --maxWorkers=2
    probe screens-w4-warm bunx jest --maxWorkers=4
    probe screens-w3-warm bunx jest --maxWorkers=3
    ;;
  bunjest)
    probe jest-node-onefile bunx jest src/ui/Artwork.test.tsx
    probe jest-bunruntime-onefile timeout 300 bun --bun node_modules/.bin/jest src/ui/Artwork.test.tsx
    tail -15 /tmp/probe-jest-bunruntime-onefile.log
    ;;
  bundle)
    O="$RUNNER_TEMP/probe-export"
    rm -rf /tmp/metro-cache
    probe ios-cold bunx expo export --platform ios --output-dir "$O"
    rm -rf /tmp/metro-cache
    probe android-cold bunx expo export --platform android --output-dir "$O"
    probe ios-warm bunx expo export --platform ios --output-dir "$O"
    probe android-warm bunx expo export --platform android --output-dir "$O"
    probe both-warm bunx expo export --platform ios --platform android --output-dir "$O"
    rm -rf /tmp/metro-cache
    ;;
esac
