# sheet.sh <player> <out> <WxH> <seconds> <columns> <width>
rm -rf "$2"; node "$(dirname "$0")/stills.cjs" "$1" "$2" "$3" "$4" && ffmpeg -y -v error -pattern_type glob -i "$2/*.jpg" -vf scale=$6:-1,tile=$5 "$2/sheet.png"
