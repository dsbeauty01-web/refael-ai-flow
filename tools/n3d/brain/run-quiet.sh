#!/bin/bash
# Runs the brain test one short run at a time, each when the shared computer is calm enough, then joins the results.
#   PORT=8982 tools/n3d/brain/run-quiet.sh [runs...]        (default: all ten)
# A run waits up to 4 minutes for the 1-minute load to drop under $CALM (default 10), then goes anyway.
cd "$(dirname "$0")/../../.." || exit 1
OUT=${OUT:-/dev/shm/out/brain}; CALM=${CALM:-10}; export TMPDIR=${TMPDIR:-/dev/shm/tmp} PORT=${PORT:-8992} MOCK=${MOCK:-18992}; mkdir -p "$OUT" "$TMPDIR"
RUNS=${*:-talk barge visit second caps cap down mic game auto tupno tupyes tupcap}
for r in $RUNS; do
  for i in $(seq 1 24); do l=$(cut -d' ' -f1 /proc/loadavg); [ "${l%.*}" -lt "$CALM" ] && break; sleep 10; done
  echo "$(date +%H:%M:%S) run $r (load $(cut -d' ' -f1 /proc/loadavg))"
  node tools/n3d/brain/test.cjs "$r" > "$OUT/console-$r.txt" 2>&1; echo "$(date +%H:%M:%S) run $r exit $?"
done
node tools/n3d/brain/test.cjs --merge > "$OUT/console-merge.txt" 2>&1; echo "merge exit $?"; tail -3 "$OUT/test-log.txt" | cut -c1-200
