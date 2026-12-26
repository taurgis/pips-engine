#!/bin/bash
# Build the APK with the plain tools of the Android SDK. Usage: build.sh <www> <apk>
set -eu
www=$(cd "$1" && pwd); apk=$2; here=$(cd "$(dirname "$0")" && pwd)
tools=$(ls -d "$ANDROID_HOME"/build-tools/3[5-9]* | sort -V | tail -1); jar=$ANDROID_HOME/platforms/android-36/android.jar
work=$(mktemp -d); mkdir -p "$work/assets" "$work/classes"
cp -R "$www" "$work/assets/www"; cp "$here/mirror.js" "$here/../probe.js" "$work/assets/"
javac -nowarn --release 17 -cp "$jar" -d "$work/classes" "$here"/src/games/pip/trial/*.java
"$tools/d8" --min-api 26 --lib "$jar" --output "$work" $(find "$work/classes" -name '*.class')
"$tools/aapt2" link -I "$jar" --manifest "$here/AndroidManifest.xml" -A "$work/assets" -o "$work/base.apk"
(cd "$work" && zip -q base.apk classes.dex)
"$tools/zipalign" -f 4 "$work/base.apk" "$apk"
keytool -genkeypair -keystore "$work/key" -storepass trial-only -alias trial -dname CN=trial -keyalg RSA -validity 60 2> /dev/null
"$tools/apksigner" sign --ks "$work/key" --ks-pass pass:trial-only "$apk"
ls -l "$apk"
