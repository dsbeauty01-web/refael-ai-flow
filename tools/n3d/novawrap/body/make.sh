#!/bin/bash
# NOVA-WRAP body (run B): the heavy steps, once. Reads the raw generated body (owner's paid file, NOT in the repo) and her model, writes the finished pictures into data/.
# bash make.sh RAW_BODY.glb BASE.glb      (about 4 minutes on 2 cores; W = work folder with npm/node_modules and py/ as in ../BRIEF.md)
# Every run works in a new folder under W/body (nothing is removed here; clear old mk.* folders by hand).
set -e
H=$(cd "$(dirname "$0")"; pwd); W=${W:-/dev/shm/nw}; mkdir -p "$W/body"; T=$(mktemp -d "$W/body/mk.XXXXXX"); mkdir -p "$T/nf" "$T/bk" "$H/data"; export NF="$T/nf"
echo "240f5e52e98b9a0442fb286a3f111e9d12342b2b4b4f944b036352f56d9baf9d  $1" | sha256sum -c -
BASE=$(realpath "$2")
cp "$H/../../novafilm/unpack.mjs" "$W/npm/wb_unpack.mjs"; cp "$H/uvsum.mjs" "$W/npm/wb_uvsum.mjs"
(cd "$W/npm" && node wb_unpack.mjs "$BASE" "$T/nf" && node wb_uvsum.mjs "$BASE" | tail -1 > "$H/data/made_for.json")
python3 "$H/prep.py" "$1" "$T"                                              # raw statue -> arrays
python3 "$H/lab_t.py" "$T"                                                  # turned to face her way, names by colour
python3 "$H/fitpose.py" "$T/tl.npz" "$T/pose.npz"                           # her pose in the statue
python3 "$H/fit.py" "$T/tb.npz" "$T/tl.npz" "$T/pose.npz" "$T/fit.npz"      # her clothes laid on the statue's, part by part
python3 "$H/bake.py" "$T/tb.npz" "$T/tl.npz" "$T/tb_color.png" "$T/fit.npz" "$T/bk"      # colours onto her pictures
python3 "$H/towebp.py" "$T/bk" "$H/data"
echo "work folder: $T"; ls -la "$H/data"
