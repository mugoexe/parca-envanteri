#!/usr/bin/bash
# SURUM dosyasındaki sürümü yayımlar: APK'yı burada üretir, Linux ve macOS paketlerini GitHub'a derletir, hepsini Releases sayfasına koyar.
# Cihazlardaki uygulamalar yeni sürümü buradan bulur. Önce değişikliklerini commit edip gönder.
set -euo pipefail
cd "$(dirname "$0")/.."
surum="$(cat SURUM)"; e="v$surum"; apk="dagitim/parca-envanteri-$surum-android.apk"
dur() { echo "$1"; exit 1; }
[[ "$surum" =~ ^[0-9]+\.[0-9]+$ ]] || dur "SURUM dosyası 1.14 gibi olmalı."
[ -z "$(git status --porcelain)" ] || dur "Kaydedilmemiş değişiklik var, önce commit et."
git fetch -q origin main --tags
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || dur "Önce değişiklikleri gönder: git push"
if gh release view "$e" >/dev/null 2>&1; then dur "$surum zaten yayımlanmış. SURUM dosyasındaki numarayı yükselt."; fi
[ -f "${PARCA_ANAHTAR:-$HOME/.local/share/parca-envanteri-imza}/imza.p12" ] || dur "Android imza anahtarı bulunamadı. Yeni anahtarla imzalanan APK eskisinin üstüne kurulmaz, yedeğini geri koy."
python3 testler/sunucu.py; python3 testler/guncelle.py
./android/derle.sh
if [ "$(git rev-parse -q --verify "$e^{commit}" || true)" != "$(git rev-parse HEAD)" ]; then git tag "$e"; fi
git push origin "$e"
echo "GitHub paketleri derliyor, birkaç dakika sürer…"
is=""
for _ in {1..20}; do
  is="$(gh run list --workflow derle.yml --branch "$e" --limit 1 --json databaseId --jq '.[0].databaseId // empty')"
  [ -n "$is" ] && break; sleep 3
done
[ -n "$is" ] || dur "Derleme başlamadı, GitHub'daki Actions sayfasına bak."
gh run watch "$is" --exit-status --interval 10 >/dev/null || dur "Derleme hata verdi: gh run view $is --log-failed"
gh release upload "$e" "$apk" --clobber
echo "Yayımlandı: $(gh release view "$e" --json url --jq .url)"
