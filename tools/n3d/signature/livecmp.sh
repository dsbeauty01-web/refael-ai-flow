#!/bin/bash
# the published files against this checkout
cd "$(dirname "$0")/../../../public/n3d/live"; for f in freeze-world.json energy-crew.json up-band.json mods/sig-freeze.js mods/sig-crew.js mods/sig-band.js nn-freeze.json nn-energy.json nn-up.json mods/freeze3.js engine.js mods/place.js mods/place-kit.js; do a=$(curl -sS -m 30 "https://refael-ai-flow.lovable.app/n3d/live/$f?x=$RANDOM" | md5sum | cut -c1-8); b=$(md5sum < $f | cut -c1-8); echo "$f $a $b $([ $a = $b ] && echo same || echo DIFFERENT)"; done
