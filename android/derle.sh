#!/usr/bin/bash
# Telefon ve tablet için tek APK üretir. Gerekenler: JAVA_HOME (JDK 17+), ANDROID_HOME (platforms;android-35, build-tools;35.0.0)
set -euo pipefail
cd "$(dirname "$0")"
[ -d ../araclar/jdk ] && : "${JAVA_HOME:=$PWD/../araclar/jdk}"
[ -d ../araclar/sdk ] && : "${ANDROID_HOME:=$PWD/../araclar/sdk}"
: "${JAVA_HOME:?JDK klasörünü ver}" "${ANDROID_HOME:?Android SDK klasörünü ver}"
export JAVA_HOME PATH="$JAVA_HOME/bin:$PATH"
surum="$(cat ../SURUM)"; kod=$((${surum%%.*} * 100 + ${surum#*.}))
mkdir -p ../dagitim; apk="../dagitim/parca-envanteri-$surum-android.apk"
bt="$ANDROID_HOME/build-tools/35.0.0"; jar="$ANDROID_HOME/platforms/android-35/android.jar"
anahtar="${PARCA_ANAHTAR:-$HOME/.local/share/parca-envanteri-imza}"
rm -rf cikti; mkdir -p cikti/{assets,gen,cls,dex}
cp -r ../web cikti/assets/web
"$bt/aapt2" compile --dir res -o cikti/res.zip
"$bt/aapt2" link -I "$jar" --version-code "$kod" --version-name "$surum" --manifest AndroidManifest.xml -A cikti/assets --java cikti/gen -o cikti/ham.apk cikti/res.zip
javac -Xlint:all,-options,-serial,-deprecation --release 11 -encoding UTF-8 -cp "$jar" -d cikti/cls $(find src cikti/gen -name '*.java')
"$bt/d8" --release --min-api 26 --lib "$jar" --output cikti/dex $(find cikti/cls -name '*.class')
(cd cikti/dex && "$JAVA_HOME/bin/jar" uf ../ham.apk classes.dex)
"$bt/zipalign" -f -p 4 cikti/ham.apk cikti/hizali.apk
# İmza anahtarı kaybolursa yeni sürüm eskisinin üstüne kurulamaz. Klasörü sakla.
if [ ! -f "$anahtar/imza.p12" ]; then
  (umask 077; mkdir -p "$anahtar"; openssl rand -hex 24 > "$anahtar/parola")
  keytool -genkeypair -keystore "$anahtar/imza.p12" -storetype PKCS12 -storepass:file "$anahtar/parola" -alias parca -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=parca-envanteri" 2>/dev/null
  chmod 600 "$anahtar/imza.p12"
fi
"$bt/apksigner" sign --ks "$anahtar/imza.p12" --ks-pass "file:$anahtar/parola" --out "$apk" cikti/hizali.apk
rm -f "$apk.idsig"
"$bt/apksigner" verify --verbose "$apk" | head -5
echo "Hazır: $(cd .. && pwd)/dagitim/$(basename "$apk")"
