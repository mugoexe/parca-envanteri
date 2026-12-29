#!/usr/bin/bash
# Uygulama menüsüne kısayol ekler. Kaldırmak için: kur.sh --kaldir (kayıtlara dokunmaz)
set -eu
kok="$(cd "$(dirname "$0")" && pwd)"
hedef="${XDG_DATA_HOME:-$HOME/.local/share}/applications/io.github.parca_envanteri.desktop"
if [ "${1:-}" = "--kaldir" ]; then rm -f "$hedef"; echo "Kısayol kaldırıldı."; exit; fi
mkdir -p "$(dirname "$hedef")"
cat > "$hedef" <<SON
[Desktop Entry]
Type=Application
Name=Parça envanteri
Comment=Elektronik parçaların nerede olduğunu gösterir
Exec=/usr/bin/python3 "$kok/parca-envanteri.py"
Icon=$kok/simge.svg
Terminal=false
Categories=Utility;
StartupWMClass=io.github.parca_envanteri
SON
echo "Kısayol eklendi: $hedef"
