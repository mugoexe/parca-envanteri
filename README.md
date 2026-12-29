# Parça envanteri

Elektronik parçaların hangi kutuda olduğunu unutanlar için. Parçalarını kutulara yazarsın, aradığını saniyeler içinde bulursun. Bilgisayar ve telefon aynı Wi-Fi ağında eşitlenir. Hesap, bulut ya da internet gerekmez.

![Kutular](belgeler/kutular.png)

| Koleksiyon | Mezarlık |
|---|---|
| ![Koleksiyon](belgeler/koleksiyon.png) | ![Mezarlık](belgeler/mezarlik.png) |

## Neler yapar

- **Kutular:** Parçaları, adetlerini ve yerlerini tutar. Yazım hatası yapsan da arama bulur.
- **Koleksiyon:** Parçaların piksel çizimli bir çantada durur. 154 parçalık kütüphaneden henüz bulmadıklarını keşfedersin.
- **Projeler:** Bir projede kullandığın parçaları ayırır, boşta kaç tane kaldığını gösterir.
- **Alışveriş:** Azalan parçaları hatırlatır.
- **Mezarlık:** Yanan parçalarını gömersin, robot da bir dahakine ne yapman gerektiğini söyler.
- **QR etiket:** Kutuya yapıştırırsın, telefonla okutunca içi açılır.

## Kurulum

Paketler [Releases](../../releases) sayfasında.

| Sistem | Dosya | Nasıl kurulur |
|---|---|---|
| Android telefon ve tablet (8.0+) | `-android.apk` | Dosyayı aç, bilinmeyen kaynağa izin ver |
| Fedora | `-linux.rpm` | `sudo dnf install ./parca-envanteri-*-linux.rpm` |
| Ubuntu 24.04+, Debian 13+ | `-linux.deb` | `sudo apt install ./parca-envanteri-*-linux.deb` |
| Diğer Linux'lar | `-linux.tar.gz` | Aç, `./masaustu/kur.sh` çalıştır. Python 3, PyGObject, GTK 3, WebKitGTK 4.1 ve openssl gerekir |
| Mac, M serisi işlemci | `-macos-apple-silicon.dmg` | Uygulamayı Applications klasörüne sürükle |
| Mac, Intel işlemci | `-macos-intel.dmg` | Uygulamayı Applications klasörüne sürükle |

macOS uygulaması Apple'a kayıtlı bir imza taşımaz. İlk açılışta engellenirse **Sistem Ayarları > Gizlilik ve Güvenlik** sayfasının altındaki **Yine de Aç** düğmesine bas.

### Telefonu bağlama

Bilgisayarda eşitleme düğmesine basıp telefon bağlantısını aç, çıkan kodu telefondaki uygulamayla okut. Bağlantı şifrelidir ve kapalı gelir. Güvenlik duvarın varsa 47812 numaralı TCP ve UDP kapısına izin ver.

### Kayıtlar nerede

| Sistem | Yer |
|---|---|
| Linux | `~/.local/share/parca-envanteri` |
| macOS | `~/Library/Application Support/parca-envanteri` |
| Android | Uygulamanın kendi alanı. Uygulamayı kaldırınca silinir, önce yedek al |

## Klasörler

```
web/          Arayüz. Bütün sistemlerde aynı dosyalar çalışır
masaustu/     Linux ve macOS pencereleri, kayıt ve eşitleme sunucusu
android/      Android uygulaması
paket/        Linux ve macOS paketleme betikleri
testler/      Sunucu denemesi
belgeler/     Ekran görüntüleri, görsel kaynakları
SURUM         Sürüm numarası, bütün paketler buradan okur
```

## Geliştirme

Linux'ta kurmadan çalıştır:

```bash
python3 masaustu/parca-envanteri.py
```

Paketleri üret, çıktılar `dagitim/` klasörüne gider:

```bash
python3 paket/linux.py
./paket/macos.sh
JAVA_HOME=... ANDROID_HOME=... ./android/derle.sh
```

`macos.sh` yalnız Mac'te çalışır. Android için JDK 17+, `platforms;android-35` ve `build-tools;35.0.0` gerekir.

Denemeler:

```bash
python3 testler/sunucu.py
python3 masaustu/parca-envanteri.py --dene
```

### Yeni sürüm çıkarma

1. `SURUM` dosyasındaki numarayı yükselt, gönder.
2. Aynı numarayla etiket gönder: `git tag v1.13 && git push origin v1.13`. GitHub, Linux ve macOS paketlerini üretip Releases sayfasına koyar.
3. APK'yı kendi bilgisayarında üretip aynı sürüme ekle: `gh release upload v1.13 dagitim/parca-envanteri-1.13-android.apk`

Android imza anahtarı `~/.local/share/parca-envanteri-imza` klasöründedir ve depoya girmez. Kaybolursa yeni sürümler eskisinin üstüne kurulamaz, bu yüzden yedeğini sakla.

## Lisans

Kod [MIT](LICENSE) lisanslıdır. Örnek fotoğraflar ve jsQR kütüphanesi kendi lisanslarıyla gelir: [belgeler/GORSEL-KAYNAKLARI.md](belgeler/GORSEL-KAYNAKLARI.md)
