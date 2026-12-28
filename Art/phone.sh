#!/bin/sh
# Builds, signs and installs on uzun's iPhone. It only installs, it does not open the app.
cd "$(dirname "$0")/.." && xcodegen generate -q || exit 1
/usr/bin/lockf -k /tmp/mac-heavy.lock xcodebuild -project BannerBeGone.xcodeproj -scheme BannerBeGone -configuration Release -destination "generic/platform=iOS" -derivedDataPath build/dd -allowProvisioningUpdates build > build/phone.log 2>&1
grep -E "error:|BUILD" build/phone.log | sort -u | head; grep -q "BUILD SUCCEEDED" build/phone.log || exit 1
xcrun devicectl device install app --device 00008140-0001643A3A06801C "build/dd/Build/Products/Release-iphoneos/Banner Be Gone.app" 2>&1 | grep -E "installed|rror" | head -4
