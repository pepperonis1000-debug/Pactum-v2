#!/usr/bin/env bash
# Local build. Requires: Node 20+, JDK 17, Android SDK (ANDROID_HOME set).
set -euo pipefail
npm install
# android/ is already generated and committed; re-run "npx expo prebuild --platform android --clean" if you change app.json native settings
(cd android && ./gradlew assembleRelease)
cp android/app/build/outputs/apk/release/app-release.apk Pactum.apk
echo "Done: $(pwd)/Pactum.apk"
