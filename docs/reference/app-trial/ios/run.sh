#!/bin/bash
# Build the shell for the simulator, start every game in it, and take a picture of each.
# Usage: run.sh <www> <out> <name of the simulator device>
set -eu
www=$1; out=$2; device=$3; here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$out"
app=$(mktemp -d)/PipTrial.app; mkdir -p "$app"
xcrun -sdk iphonesimulator swiftc -O -target "$(uname -m)-apple-ios15.0-simulator" "$here/main.swift" -o "$app/PipTrial"
cp "$here/Info.plist" "$here/../probe.js" "$app/"; cp -R "$www" "$app/www"
id=$(xcrun simctl list devices available | grep -F "    $device (" | tail -1 | grep -oE '[0-9A-F-]{36}')
xcrun simctl boot "$id" || true; xcrun simctl bootstatus "$id" -b > /dev/null
xcrun simctl install "$id" "$app"
show() { # page, name of the picture, more environment
  env SIMCTL_CHILD_PIP_PAGE="$1" ${3:-} xcrun simctl launch --terminate-running-process "$id" games.pip.trial > /dev/null
  sleep ${4:-22}; xcrun simctl io "$id" screenshot "$out/$2.png" > /dev/null 2>&1
}
show index.html start
for game in $(cd "$www" && ls -d pips-*); do show "$game/index.html" "$game"; done
show pips-pocket-forts/index.html forts-after-wipe SIMCTL_CHILD_PIP_WIPE=1
show "index.html#tour" after-tour "" 170
xcrun simctl spawn "$id" log show --last 15m --style compact --predicate 'process == "PipTrial"' | grep -o 'PIP .*' | tee "$out/report.txt"
