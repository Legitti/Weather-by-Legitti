#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?}" "${ECJ:?}" "${BUNDLETOOL:?}" "${KEYSTORE:?}" "${PASSFILE:?}" "${KEY_ALIAS:?}"
mkdir -p out
dir=$(mktemp -d "$PWD/out/play-XXXXXX")
echo "$dir"
cargo build --locked --target wasm32-unknown-unknown --release
mkdir -p "$dir"/{base/{manifest,assets,dex},classes,java,res/font}
cp -r res/. "$dir/res/"
for asset in assets/*; do
  case "$asset" in assets/updates.js|assets/solis.wasm) continue;; esac
  cp "$asset" "$dir/base/assets/"
done
cp target/wasm32-unknown-unknown/release/solis.wasm "$dir/base/assets/"
cp assets/{comfortaa,quicksand}.ttf "$dir/res/font/"
for layout in compact widget tall; do
  sed 's|@font/comfortaa|@font/quicksand|g' "res/layout/$layout.xml" > "$dir/res/layout/${layout}_quicksand.xml"
done
python3 play/prepare.py "$dir"
aapt2 compile --dir "$dir/res" -o "$dir/res.zip"
aapt2 link --proto-format -I "$ANDROID_JAR" --manifest "$dir/AndroidManifest.xml" --java "$dir/java" -o "$dir/linked.zip" "$dir/res.zip"
(cd "$dir/base" && unzip -q ../linked.zip && mv AndroidManifest.xml manifest/)
java -jar "$ECJ" -1.8 -proc:none -bootclasspath "$ANDROID_JAR:$(dirname "$(command -v d8)")/core-lambda-stubs.jar" -d "$dir/classes" "$dir"/*.java "$dir/java/com/legitti/weather/R.java"
d8 --min-api 26 --lib "$ANDROID_JAR" --output "$dir/base/dex" "$dir/classes/com/legitti/weather/"*.class
(cd "$dir/base" && zip -qr ../base.zip .)
java -jar "$BUNDLETOOL" build-bundle --modules="$dir/base.zip" --output="$dir/unsigned.aab"
signer=(java -m jdk.jartool/sun.security.tools.jarsigner.Main)
"${signer[@]}" -keystore "$KEYSTORE" -storepass:file "$PASSFILE" -signedjar "$dir/play.aab" "$dir/unsigned.aab" "$KEY_ALIAS"
"${signer[@]}" -verify "$dir/play.aab"
java -jar "$BUNDLETOOL" validate --bundle="$dir/play.aab"
cp "$dir/play.aab" out/com.legitti.weather-2.92.aab
