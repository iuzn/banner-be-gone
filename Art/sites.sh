#!/bin/sh
# Opens each page in the simulator's Safari and keeps a picture in build/shots. Usage: Art/sites.sh name=url ...
cd "$(dirname "$0")/.." && mkdir -p build/shots
for s in "$@"; do n=${s%%=*}; xcrun simctl openurl "Hece iPhone" "${s#*=}"; sleep 5
  xcrun simctl io "Hece iPhone" screenshot "build/shots/$n.png" >/dev/null 2>&1; sips -Z 700 "build/shots/$n.png" >/dev/null; done
