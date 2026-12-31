# Google Play build

Run play/build.sh from this repository. The script stages a clean Play edition in out/play-* without changing the GitHub APK or web sources. For later versions review the pinned version and transformation markers in AndroidManifest.xml and prepare.py and the output filename in build.sh. Update the policy and listing when data practices change.

Requires bash, zip, unzip, Python 3, Rust with wasm32-unknown-unknown, Java 21 with jdk.jartool, Eclipse ECJ, Android platform 36, Android build tools 35 or newer (aapt2 and d8 on PATH with core-lambda-stubs.jar beside d8) and Google bundletool 1.18.3. Set absolute paths for ANDROID_JAR, ECJ, BUNDLETOOL, KEYSTORE and PASSFILE. Set KEY_ALIAS to your signing alias. PASSFILE contains the keystore password and the key uses that same password. Keep credentials outside the checkout.

    bash play/build.sh

The signed, validated file is out/com.legitti.weather-2.92.aab. The source archive deliberately excludes keys. Keep the release keystore and recovery details securely backed up. If registering a separate upload key, rebuild with the registered upload keystore. Play uses com.legitti.weather and has its own version code sequence. Never include the APK installer in a Play upload.
