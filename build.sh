#!/bin/bash
set -eu
mkdir -p out/classes
cargo build --locked --target wasm32-unknown-unknown --release
cp target/wasm32-unknown-unknown/release/solis.wasm assets/
version=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' AndroidManifest.xml)
test -n "$version"
mkdir -p out/ui
cp assets/* out/ui/
sed "s/__APP_VERSION__/$version/g" assets/app.js > out/ui/app.js
mkdir -p out/widget-res/font
cp assets/comfortaa.ttf assets/quicksand.ttf out/widget-res/font/
mkdir -p out/widget-res/layout
for layout in compact widget tall; do
  sed 's|@font/comfortaa|@font/quicksand|g' "res/layout/$layout.xml" > "out/widget-res/layout/${layout}_quicksand.xml"
done
aapt package -f -M AndroidManifest.xml -I "$ANDROID_JAR" -S res -S out/widget-res -A out/ui -J out -F out/raw.apk
java -jar "$ECJ" -1.8 -proc:none -bootclasspath "$ANDROID_JAR:$(dirname "$(command -v d8)")/core-lambda-stubs.jar" -d out/classes Main.java BackupCrypto.java Updater.java Forecast.java Foreca.java AccuWeather.java Outlook.java SolarEvent.java WeatherWidget.java RefreshJob.java out/R.java
d8 --min-api 26 --lib "$ANDROID_JAR" --output out out/classes/app/solis/forecast/*.class
(cd out && aapt add raw.apk classes.dex)
zipalign -f 4 out/raw.apk out/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:PASS --out "Weather-by-Legitti-$version.apk" out/aligned.apk
apksigner verify --verbose "Weather-by-Legitti-$version.apk"
