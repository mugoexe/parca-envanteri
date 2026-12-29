#!/usr/bin/env python3
"""Linux paketlerini üretir: .rpm, .deb ve kurulumsuz .tar.gz. Çıktılar dagitim/ klasörüne gider.

rpm için rpmbuild gerekir; yoksa o adım atlanır. deb ve tar.gz için Python yeter.
"""
import gzip, hashlib, io, pathlib, re, shutil, subprocess, sys, tarfile, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "dagitim"
VER = (ROOT / "SURUM").read_text().strip()
APP, ID = "parca-envanteri", "io.github.parca_envanteri"
DESC = "Elektronik parçaların nerede olduğunu gösterir"
FILES = [ROOT / "LICENSE", ROOT / "SURUM", ROOT / "belgeler" / "GORSEL-KAYNAKLARI.md"] + [ROOT / "masaustu" / n for n in ("parca-envanteri.py", "sunucu.py", "guncelle.py", "simge.svg")] + sorted(p for p in (ROOT / "web").rglob("*") if p.is_file())
DESKTOP = f"""[Desktop Entry]
Type=Application
Name=Parça envanteri
Comment={DESC}
Exec={APP}
Icon={ID}
Terminal=false
Categories=Utility;
StartupWMClass={ID}
"""


def tree():
    """Kurulu dosyalar: (yol, içerik, izin)"""
    for f in FILES:
        yield f"usr/share/{APP}/{f.relative_to(ROOT)}", f.read_bytes(), 0o644
    yield f"usr/share/doc/{APP}/copyright", (ROOT / "LICENSE").read_bytes() + "\nFotoğraflar ve jsQR kendi lisanslarıyla gelir: ".encode() + f"/usr/share/{APP}/belgeler/GORSEL-KAYNAKLARI.md\n".encode(), 0o644
    yield f"usr/bin/{APP}", f'#!/bin/sh\nexec /usr/bin/python3 /usr/share/{APP}/masaustu/parca-envanteri.py "$@"\n'.encode(), 0o755
    yield f"usr/share/applications/{ID}.desktop", DESKTOP.encode(), 0o644
    yield f"usr/share/icons/hicolor/scalable/apps/{ID}.svg", (ROOT / "masaustu" / "simge.svg").read_bytes(), 0o644


def tar(entries, prefix=""):
    """Aynı girdiden hep aynı dosyayı üretir."""
    raw, dirs = io.BytesIO(), set()
    with tarfile.open(fileobj=raw, mode="w", format=tarfile.GNU_FORMAT) as t:
        for name, data, mode in entries:
            for d in reversed(pathlib.PurePosixPath(name).parents):
                if str(d) != "." and d not in dirs:
                    dirs.add(d)
                    i = tarfile.TarInfo(f"{prefix}{d}")
                    i.type, i.mode = tarfile.DIRTYPE, 0o755
                    t.addfile(i)
            i = tarfile.TarInfo(prefix + name)
            i.size, i.mode = len(data), mode
            t.addfile(i, io.BytesIO(data))
    return gzip.compress(raw.getvalue(), 9, mtime=0)


def deb():
    files = list(tree())
    size = sum(len(d) for _, d, _ in files) // 1024 + 1
    control = f"""Package: {APP}
Version: {VER}
Architecture: all
Maintainer: Parca envanteri <noreply@github.com>
Installed-Size: {size}
Depends: python3 (>= 3.9), python3-gi, gir1.2-gtk-3.0, gir1.2-webkit2-4.1, librsvg2-common, openssl
Section: utils
Priority: optional
Description: {DESC}
""".encode()
    sums = "".join(f"{hashlib.md5(d).hexdigest()}  {n}\n" for n, d, _ in files).encode()
    members = [("debian-binary", b"2.0\n"), ("control.tar.gz", tar([("control", control, 0o644), ("md5sums", sums, 0o644)], "./")), ("data.tar.gz", tar(files, "./"))]
    f = OUT / f"{APP}-{VER}-linux.deb"
    with open(f, "wb") as o:
        o.write(b"!<arch>\n")
        for name, data in members:
            o.write(f"{name:<16}{0:<12}{0:<6}{0:<6}{'100644':<8}{len(data):<10}`\n".encode() + data + b"\n" * (len(data) % 2))
    return f


def portable():
    top = f"{APP}-{VER}"
    files = [(f"{top}/{f.relative_to(ROOT)}", f.read_bytes(), 0o644) for f in FILES]
    files.append((f"{top}/masaustu/kur.sh", (ROOT / "masaustu" / "kur.sh").read_bytes(), 0o755))
    f = OUT / f"{APP}-{VER}-linux.tar.gz"
    f.write_bytes(tar(files))
    return f


def rpm():
    if not shutil.which("rpmbuild"):
        print("rpmbuild yok, .rpm atlandı")
        return None
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t)
        for n, d, m in tree():
            p = t / "agac" / n
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(d)
            p.chmod(m)
        (t / "p.spec").write_text(f"""Name: {APP}
Version: {VER}
Release: 1
Summary: {DESC}
License: MIT AND Apache-2.0 AND CC-BY-SA-4.0 AND CC-BY-SA-3.0 AND CC-BY-SA-2.0 AND CC-BY-2.0 AND CC-BY-2.5 AND CC0-1.0
BuildArch: noarch
AutoReqProv: no
Requires: python3 >= 3.9, python3-gobject, gtk3, webkit2gtk4.1, librsvg2, openssl
%description
{DESC}. Telefonla aynı ağda eşitlenir.
%install
cp -a {t}/agac/. %{{buildroot}}/
%files
/usr/bin/{APP}
/usr/share/{APP}
/usr/share/doc/{APP}
/usr/share/applications/{ID}.desktop
/usr/share/icons/hicolor/scalable/apps/{ID}.svg
""")
        r = subprocess.run(["rpmbuild", "-bb", "--define", f"_topdir {t}/r", "--define", "__brp_python_bytecompile %{nil}", str(t / "p.spec")], capture_output=True, text=True)
        if r.returncode:
            sys.exit(r.stdout + r.stderr)
        f = OUT / f"{APP}-{VER}-linux.rpm"
        shutil.copy(next((t / "r" / "RPMS").rglob("*.rpm")), f)
        return f


if __name__ == "__main__":
    if not re.fullmatch(r"\d+\.\d+", VER):
        sys.exit("SURUM dosyası 1.13 gibi olmalı")
    OUT.mkdir(exist_ok=True)
    for f in (portable(), deb(), rpm()):
        if f:
            print(f"{f.relative_to(ROOT)}  {f.stat().st_size // 1024} KB")
