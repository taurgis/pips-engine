#!/bin/bash
# Start every game in the emulator and take a picture of each. Usage: run.sh <apk> <www> <out>
set -eu
apk=$1; www=$2; out=$3; mkdir -p "$out"
adb install -r "$apk"; adb logcat -c
adb shell dumpsys webviewupdate | grep -i 'current webview' | tee "$out/report.txt"
show() { # page, name of the picture, more
  adb shell am force-stop games.pip.trial
  adb shell am start -W -n games.pip.trial/.Main --es page "$1" ${3:-} | grep TotalTime || true
  sleep ${4:-18}; adb exec-out screencap -p > "$out/$2.png"
}
show index.html start
for game in $(cd "$www" && ls -d pips-*); do show "$game/index.html" "$game"; done
show pips-pocket-forts/index.html forts-after-wipe "--ez wipe true"
show "index.html#tour" after-tour "" 170
adb logcat -d -s PIP:I chromium:E AndroidRuntime:E | tee -a "$out/report.txt"
