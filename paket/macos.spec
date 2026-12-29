# PyInstaller tarifi. Doğrudan çalıştırma, paket/macos.sh kullan.
import pathlib
kok = pathlib.Path(SPECPATH).parent
surum = (kok / "SURUM").read_text().strip()
a = Analysis([str(kok / "masaustu" / "parca-envanteri-mac.py")], pathex=[str(kok / "masaustu")], datas=[(str(kok / "web"), "web"), (str(kok / "LICENSE"), "."), (str(kok / "SURUM"), "."), (str(kok / "belgeler" / "GORSEL-KAYNAKLARI.md"), ".")],
             hiddenimports=["sunucu", "guncelle", "certifi"], excludes=["tkinter"])
exe = EXE(PYZ(a.pure), a.scripts, [], exclude_binaries=True, name="parca-envanteri", console=False)
app = BUNDLE(COLLECT(exe, a.binaries, a.datas, name="parca-envanteri"), name="Parça envanteri.app", icon=str(kok / "build" / "simge.icns"),
             bundle_identifier="io.github.parca-envanteri", version=surum,
             info_plist={"CFBundleDisplayName": "Parça envanteri", "CFBundleVersion": surum, "LSMinimumSystemVersion": "11.0", "NSHighResolutionCapable": True,
                         "CFBundleDevelopmentRegion": "tr", "LSApplicationCategoryType": "public.app-category.utilities",
                         "NSAppTransportSecurity": {"NSAllowsLocalNetworking": True, "NSAllowsArbitraryLoadsInWebContent": True},
                         "NSLocalNetworkUsageDescription": "Telefonundaki envanterle aynı ağda eşitlenmek için."})
