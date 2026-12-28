#!/bin/sh
# Builds for the one simulator and installs there.
cd "$(dirname "$0")/.." && xcodegen generate -q || exit 1
/usr/bin/lockf -k /tmp/mac-heavy.lock xcodebuild -project BannerBeGone.xcodeproj -scheme BannerBeGone -configuration Debug -destination "generic/platform=iOS Simulator" -derivedDataPath build/dd build > build/sim.log 2>&1
grep -E "error:|BUILD" build/sim.log | sort -u | head -20
xcrun simctl install "Hece iPhone" "build/dd/Build/Products/Debug-iphonesimulator/Banner Be Gone.app"
