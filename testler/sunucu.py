#!/usr/bin/env python3
"""Yerel sunucunun temel denemesi. Geçici klasörde çalışır, gerçek kayıtlara dokunmaz: python3 testler/sunucu.py"""
import json, pathlib, socket, ssl, sys, tempfile, urllib.error, urllib.parse, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "masaustu"))
sys.dont_write_bytecode = True
from sunucu import Hub


def ask(url, token="", body=None, method=None, ctx=None):
    data = body if isinstance(body, bytes) or body is None else json.dumps(body).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data, {"Authorization": "Bearer " + token}, method=method), timeout=10, context=ctx) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, b""


def no_dns(*a):
    raise AssertionError("sunucu açılırken bilgisayar adı DNS'e soruluyor, macOS'ta uygulamayı dondurur")


def stamp(n):
    return f"{n:015d}-aaaaaa"


socket.getfqdn = no_dns
with tempfile.TemporaryDirectory() as t:
    t = pathlib.Path(t)
    hub = Hub(t / "kayit", ROOT / "web", t / "yedek", lan_port=47899)
    u, tok = f"http://127.0.0.1:{hub.port}", hub.local_token
    assert b"kutuphane.js" in ask(u + "/")[1], "arayüz gelmiyor"
    assert ask(u + "/../masaustu/sunucu.py")[0] == 404, "web klasörünün dışı okunuyor"
    assert ask(u + "/sync", "yanlis", {})[0] == 403, "anahtarsız istek kabul edildi"

    # İki cihaz aynı parçanın farklı alanlarını değiştirir, ikisi de korunur.
    k, base = "parts/p1", {"name": "LED", "qty": 5}
    doc = lambda v, s, f: {"since": 0, "docs": [{"k": k, "v": v, "s": s, "f": f}]}
    ask(u + "/sync", tok, doc(base, stamp(1), {"name": stamp(1), "qty": stamp(1)}))
    ask(u + "/sync", tok, doc({"name": "LED", "qty": 9}, stamp(2), {"name": stamp(1), "qty": stamp(2)}))
    out = json.loads(ask(u + "/sync", tok, doc({"name": "Kırmızı LED", "qty": 5}, stamp(3), {"name": stamp(3), "qty": stamp(1)}))[1])
    assert out["docs"][-1]["v"] == {"name": "Kırmızı LED", "qty": 9}, out

    # Telefon bağlantısı: sertifika üretilir, yalnız eşleşme anahtarı kabul edilir.
    lan = json.loads(ask(u + "/desk/lan", tok, {"on": True})[1])
    assert lan["on"], lan
    ctx = ssl._create_unverified_context()
    s = "https://127.0.0.1:47899/sync"
    assert ask(s, tok, {"since": 0}, ctx=ctx)[0] == 403, "pencerenin anahtarı ağda geçiyor"
    assert ask(s, hub.store.get("token"), {"since": 0}, ctx=ctx)[0] == 200
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as q:
        q.settimeout(5)
        q.sendto(b"PARCA?", ("127.0.0.1", 47899))
        assert q.recvfrom(64)[0] == b"PARCA!", "telefon bilgisayarı bulamaz"
    # Kapatıp hemen yeniden açınca kapı boşalmış olmalı.
    for on in (False, True, False):
        r = json.loads(ask(u + "/desk/lan", tok, {"on": on})[1])
        assert r["on"] is on and not r["error"], r

    path = json.loads(ask(u + "/desk/backup", tok, {})[1])["path"]
    assert json.loads(pathlib.Path(path).read_text(encoding="utf-8"))["belgeler"][k]["qty"] == 9
    hub.store.db.close()
print("Sunucu denemesi geçti.")
