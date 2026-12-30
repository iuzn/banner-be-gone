#!/bin/sh
# Real iPad screens for Art/store_ipad.py. Usage: Art/store_ipad.sh UDID off|on|popup|popup-tr|make, a booted 13-inch iPad
# simulator held upright, with the Debug app from build/dd on it. Order: off; then turn the extension on in Settings (Allow
# Extension, All Websites: Allow); on; then open Safari's extensions button and Banner Be Gone on the test page and take
# popup, the same in Turkish for popup-tr; make. Not run yet (2026-12-30): the pictures wait for the coordinator's word.
cd "$(dirname "$0")/.." || exit 1
U=${1:?give the UDID of the iPad simulator}; B=com.ibrahimuzun.Banner-Be-Gone; R=build/raw; mkdir -p $R
shot() { xcrun simctl io "$U" screenshot "$R/$1.png" >/dev/null 2>&1; }
page() { xcrun simctl openurl "$U" "http://127.0.0.1:8931/page.html?$1"; sleep 5; shot "$2"; }
app() { xcrun simctl launch --terminate-running-process "$U" $B -on YES -AppleLanguages "($1)" >/dev/null; sleep 5; shot "$2"; }
xcrun simctl status_bar "$U" override --time 9:41 --batteryState discharging --batteryLevel 100 --wifiBars 3
case "$2" in off|on) python3 -m http.server 8931 --bind 127.0.0.1 --directory Art >/dev/null 2>&1 & P=$!; sleep 1 ;; esac
case "$2" in
  off) page bar1 bar-off; page sheet1 sheet-off ;;
  on) page bar2 bar-on; page sheet2 sheet-on; app en app-on; app tr app-on-tr
      xcrun simctl openurl "$U" https://ibrahimuzun.com/banner-be-gone/try ;;
  popup|popup-tr) shot "$2" ;;
  make) Art/store_ipad.py $R build/store-ipad ;;
  *) echo "off, on, popup, popup-tr or make"; exit 2 ;;
esac
[ -z "$P" ] || kill "$P"
