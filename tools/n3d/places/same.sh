#!/bin/sh
# are the published files the same as in this checkout?  sh same.sh file...   (paths under public/n3d)
B=https://refael-ai-flow.lovable.app/n3d; R=$(cd "$(dirname "$0")/../../../public/n3d" && pwd); bad=0
for f in "$@"; do a=$(sha256sum < "$R/$f"); b=$(curl -s "$B/$f?x=$(date +%s)" | sha256sum); if [ "$a" = "$b" ]; then echo "same $f"; else echo "DIFFERENT $f"; bad=1; fi; done; exit $bad
