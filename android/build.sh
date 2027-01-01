#!/bin/bash
# Builds Reggie.apk without Android Studio. Needs: a JDK, aapt, zipalign, apksigner, dalvik-exchange (all in Ubuntu).
#   ANDROID_JAR  an android.jar for API 34     KEYSTORE, KEYPASS  the signing key (never in this repository: an update only installs if it is signed with the same one)
set -e; cd "$(dirname "$0")"; B=$(mktemp -d); trap 'rm -rf "$B"' EXIT; mkdir -p "$B/gen" "$B/cls"
aapt package -f -m -M AndroidManifest.xml -S res -I "$ANDROID_JAR" -J "$B/gen" -F "$B/a.apk"
javac -nowarn -Xlint:-options --release 8 -cp "$ANDROID_JAR" -d "$B/cls" $(find src "$B/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output="$B/classes.dex" "$B/cls"
(cd "$B" && aapt add a.apk classes.dex > /dev/null)
zipalign -f 4 "$B/a.apk" "$B/b.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out ../Reggie.apk "$B/b.apk"; rm -f ../Reggie.apk.idsig
apksigner verify --verbose ../Reggie.apk | head -5; ls -l ../Reggie.apk
