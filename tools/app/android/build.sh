#!/usr/bin/env bash
# Builds the Android package of "Nova and friends" from zero. See README.md.
#   bash tools/app/android/build.sh
# Needs: Java 17 or newer, curl, unzip, python3 with Pillow (only to remake the icons), internet.
# Everything big goes under NOVA_WORK (default /dev/shm/app). Nothing big and no key goes into the repo.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="${NOVA_WORK:-/dev/shm/app}"
export ANDROID_HOME="${ANDROID_HOME:-$WORK/android-sdk}"
export GRADLE_USER_HOME="${GRADLE_USER_HOME:-$WORK/gradle}"
OUT="${NOVA_OUT:-$WORK/out}"
CLT_ZIP="commandlinetools-linux-13114758_latest.zip"   # on a Mac: commandlinetools-mac-..., on Windows use Android Studio
mkdir -p "$ANDROID_HOME" "$GRADLE_USER_HOME" "$OUT"

if [ ! -x "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" ]; then
  echo "[build] getting the Android command line tools"
  curl -fsS -o "$WORK/clt.zip" "https://dl.google.com/android/repository/$CLT_ZIP"
  rm -rf "$ANDROID_HOME/cmdline-tools/latest" "$ANDROID_HOME/cmdline-tools/cmdline-tools"
  mkdir -p "$ANDROID_HOME/cmdline-tools" && unzip -q -o "$WORK/clt.zip" -d "$ANDROID_HOME/cmdline-tools"
  mv "$ANDROID_HOME/cmdline-tools/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest" && rm -f "$WORK/clt.zip"
fi
if [ ! -d "$ANDROID_HOME/platforms/android-36" ] || [ ! -d "$ANDROID_HOME/build-tools/36.0.0" ]; then
  echo "[build] getting Android platform 36 and build tools 36.0.0 (this accepts the Android SDK licences)"
  yes | "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" --licenses > /dev/null 2>&1 || true
  "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" "platforms;android-36" "build-tools;36.0.0" "platform-tools" > /dev/null
fi

# a key from outside: a file with NOVA_KEYSTORE=..., NOVA_KEYSTORE_PASSWORD=..., NOVA_KEY_ALIAS=..., NOVA_KEY_PASSWORD=...
KEYFILE="${NOVA_KEY_FILE:-$WORK/keys/test-key.properties}"
if [ -z "${NOVA_KEYSTORE:-}" ] && [ -f "$KEYFILE" ]; then set -a; . "$KEYFILE"; set +a; fi
if [ -n "${NOVA_KEYSTORE:-}" ]; then echo "[build] signing with the key file $NOVA_KEYSTORE"; else echo "[build] no key given: the debug package gets Android's throw-away debug key, the release package stays unsigned"; fi

cd "$HERE"
ok=0
for try in 1 2 3 4 5 6 7 8; do   # the public library store sometimes answers "too many requests"; what was fetched is kept
  if ./gradlew assembleDebug assembleRelease bundleRelease > "$OUT/build.log" 2>&1; then ok=1; break; fi
  echo "[build] try $try failed (see $OUT/build.log), waiting 30 s"; sleep 30
done
[ "$ok" = 1 ] || { echo "[build] FAILED. Last lines:"; tail -20 "$OUT/build.log"; exit 1; }

TAG="TESTKEY"; case "${NOVA_KEYSTORE:-}" in "") TAG="NOKEY";; *TEST*) TAG="TESTKEY";; *) TAG="signed";; esac
cp app/build/outputs/apk/debug/app-debug.apk "$OUT/nova-and-friends-debug-$TAG.apk"
cp app/build/outputs/apk/release/app-release*.apk "$OUT/nova-and-friends-release-$TAG.apk"
cp app/build/outputs/bundle/release/app-release.aab "$OUT/nova-and-friends-release-$TAG.aab"
echo "[build] done:"; ls -la "$OUT"/nova-and-friends-*
"$ANDROID_HOME/build-tools/36.0.0/aapt" dump badging "$OUT/nova-and-friends-debug-$TAG.apk" | grep -E "^package|sdkVersion|targetSdk|uses-permission" || true
"$ANDROID_HOME/build-tools/36.0.0/apksigner" verify --print-certs "$OUT/nova-and-friends-debug-$TAG.apk" | grep 'SHA-256' || true
