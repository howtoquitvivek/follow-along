#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

export JAVA_HOME="${JAVA_HOME:-/usr/lib/jvm/java-21-openjdk-amd64}"
if [ -d "$JAVA_HOME/bin" ]; then
  export PATH="$JAVA_HOME/bin:$PATH"
fi

ADB_BIN="/mnt/c/Users/howtoquitvivek/AppData/Local/Android/Sdk/platform-tools/adb.exe"
CMD="${1:-web}"

case "$CMD" in
  web)
    echo "Starting Follow Along web dev server..."
    npm run dev
    ;;
  test)
    echo "Running tests, TypeScript check, lint, and production build..."
    npm test
    npx tsc -b
    npm run lint
    npm run build
    ;;
  android)
    echo "Building web app and syncing Android..."
    npm run build
    npx cap sync android
    (cd android && ./gradlew assembleDebug)
    APK_PATH="$ROOT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
    echo "Debug APK built: $APK_PATH"
    if [ -x "$ADB_BIN" ]; then
      DEVICE_ID="$("$ADB_BIN" devices | awk 'NR>1 && $2=="device" {print $1; exit}')"
      if [ -n "$DEVICE_ID" ]; then
        cp "$APK_PATH" /mnt/c/Users/howtoquitvivek/AppData/Local/Temp/follow-along-debug.apk
        "$ADB_BIN" -s "$DEVICE_ID" install -r "C:\\Users\\howtoquitvivek\\AppData\\Local\\Temp\\follow-along-debug.apk"
        echo "Installed on Android device: $DEVICE_ID"
      else
        echo "No Android device attached. Skipping adb install."
      fi
    fi
    ;;
  release)
    echo "Running verification before release APK..."
    npm test
    npx tsc -b
    npm run lint
    npm run build
    npx cap sync android
    (cd android && ./gradlew assembleRelease)
    RELEASE_APK="$ROOT_DIR/android/app/build/outputs/apk/release/app-release.apk"
    echo "Release APK built: $RELEASE_APK"
    ;;
  *)
    echo "Usage: $0 {web|test|android|release}"
    exit 1
    ;;
esac
