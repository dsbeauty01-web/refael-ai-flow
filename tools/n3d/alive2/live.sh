#!/bin/sh
# n10: do the live files match a commit?  sh tools/n3d/alive2/live.sh <commit> file...   (files under public/n3d/live)
c=$1; shift; ok=0; bad=0
for f in "$@"; do a=$(curl -s --max-time 30 "https://refael-ai-flow.lovable.app/n3d/live/$f?v=$(date +%s)" | sha256sum | cut -c1-16); b=$(git show "$c:public/n3d/live/$f" | sha256sum | cut -c1-16)
  if [ "$a" = "$b" ]; then ok=$((ok+1)); else bad=$((bad+1)); echo "DIFFERENT $f live $a git $b"; fi; done; echo "live check against $c: $ok same, $bad different"
