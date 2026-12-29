#!/bin/bash
# macOS uygulamasını ve .dmg dosyasını üretir. Yalnız Mac'te çalışır, Python 3.10+ ister.
set -euo pipefail
cd "$(dirname "$0")/.."
[ "$(uname)" = Darwin ] || { echo "Bu betik Mac'te çalışır. Mac'in yoksa GitHub Actions bunu senin yerine yapar."; exit 1; }
surum="$(cat SURUM)"; mimari="$(uname -m)"; [ "$mimari" = arm64 ] && ad=apple-silicon || ad=intel
rm -rf build; mkdir -p build/simge.iconset dagitim
python3 -m venv build/ortam
build/ortam/bin/pip install -q -r paket/macos-gerekli.txt
for b in 16 32 128 256 512; do
  sips -z $b $b paket/simge-1024.png --out "build/simge.iconset/icon_${b}x${b}.png" >/dev/null
  sips -z $((b * 2)) $((b * 2)) paket/simge-1024.png --out "build/simge.iconset/icon_${b}x${b}@2x.png" >/dev/null
done
iconutil -c icns build/simge.iconset -o build/simge.icns
build/ortam/bin/pyinstaller --noconfirm --log-level WARN --distpath build/cikti --workpath build/ara paket/macos.spec
app="build/cikti/Parça envanteri.app"
codesign --verify --deep "$app"
"$app/Contents/MacOS/parca-envanteri" --dene
mkdir build/disk; cp -R "$app" build/disk/; ln -s /Applications build/disk/Applications
hdiutil create -quiet -ov -volname "Parca envanteri" -srcfolder build/disk -format UDZO "dagitim/parca-envanteri-$surum-macos-$ad.dmg"
ls -lh dagitim/*.dmg
