#!/usr/bin/env bash
set -euo pipefail

# Load JDK 21 & Android SDK environment installed in Oracle Linux WSL
if [ -f /etc/profile.d/android.sh ]; then
  source /etc/profile.d/android.sh
fi

: "${JAVA_HOME:?JAVA_HOME is not set. Install JDK 21 and configure /etc/profile.d/android.sh.}"
: "${ANDROID_HOME:=/opt/android-sdk}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
STAGE="/root/jyotishsutra-build"

echo "=== 1. Staging android/ and @capacitor/ into Linux FS ==="
rm -rf "$STAGE"
mkdir -p "$STAGE/node_modules"
cp -a "$ROOT_DIR/android" "$STAGE/android"
cp -a "$ROOT_DIR/node_modules/@capacitor" "$STAGE/node_modules/@capacitor"

sed -i 's/\r$//' "$STAGE/android/gradlew"
chmod +x "$STAGE/android/gradlew"
sed -i 's/networkTimeout=10000/networkTimeout=120000/' "$STAGE/android/gradle/wrapper/gradle-wrapper.properties"

echo "sdk.dir=$ANDROID_HOME" > "$STAGE/android/local.properties"

# Use pre-cached Gradle distribution if present (avoids repeated 200MB downloads)
GRADLE_VER="8.14.3"
ZIP_PATH="/tmp/gradle-${GRADLE_VER}-all.zip"
if [ ! -f "$ZIP_PATH" ]; then
  echo "=== Downloading Gradle ${GRADLE_VER} distribution ==="
  curl -fL --retry 5 --retry-delay 3 --connect-timeout 30 \
    "https://services.gradle.org/distributions/gradle-${GRADLE_VER}-all.zip" -o "$ZIP_PATH"
fi
sed -i "s|https\\\\://services.gradle.org/distributions/gradle-${GRADLE_VER}-all.zip|file\\://${ZIP_PATH}|" \
  "$STAGE/android/gradle/wrapper/gradle-wrapper.properties"

echo "=== 2. Running Gradle assembleDebug ==="
cd "$STAGE/android"
./gradlew assembleDebug --no-daemon

echo "=== 3. Copying APK back to workspace & verifying ==="
APK_NAME="JyotishSutra-v4.1-debug.apk"
OUT_SRC="$STAGE/android/app/build/outputs/apk/debug/app-debug.apk"
OUT_DST="$ROOT_DIR/releases/$APK_NAME"
mkdir -p "$ROOT_DIR/releases"
cp -f "$OUT_SRC" "$OUT_DST"

ls -lh "$OUT_DST"
if [ -x "$ANDROID_HOME/build-tools/36.0.0/aapt2" ]; then
  BADGING="$("$ANDROID_HOME/build-tools/36.0.0/aapt2" dump badging "$OUT_DST")"
  printf '%s\n' "$BADGING" | head -n 10
fi

echo "=== APK BUILD COMPLETE: $OUT_DST ==="
