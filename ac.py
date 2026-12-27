# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Haritayı yalnızca bu bilgisayarda açar (127.0.0.1). İnternete açılmaz."""
import functools, http.server, pathlib, sys, urllib.request, webbrowser

ADRES = "http://127.0.0.1:8793/"
WEB = pathlib.Path(__file__).resolve().parent / "web"


class Sunucu(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *a):
        pass


class Tek(http.server.ThreadingHTTPServer):
    allow_reuse_address = False   # Windows'ta aynı kapıyı iki kez açmayı önler


if not (WEB / "veri" / "ozet.json").exists():
    raise SystemExit("Harita verisi yok. Önce 1-cek.py ve 2-hesapla.py çalıştırılmalı (README.tr.md).")
if not (WEB / "veri" / "baslik").is_dir():
    raise SystemExit("Harita verisi eski biçimde. Bir kez parca.py çalıştırın; harita yeniden hesaplanmaz.")
try:
    s = Tek(("127.0.0.1", 8793), functools.partial(Sunucu, directory=str(WEB)))
except OSError:
    try:
        acik = "<title>Bilgi Atlası</title>" in urllib.request.urlopen(ADRES, timeout=5).read().decode()
    except (OSError, UnicodeDecodeError):
        acik = False
    if not acik:
        raise SystemExit("8793 numaralı kapıyı başka bir program kullanıyor.")
    print("Harita zaten açık.")
    if "tarayicisiz" not in sys.argv: webbrowser.open(ADRES)
    raise SystemExit
print("Bilgi Atlası açık:", ADRES, "\nKapatmak için bu pencereyi kapatın.", flush=True)
if "tarayicisiz" not in sys.argv:
    webbrowser.open(ADRES)
s.serve_forever()
