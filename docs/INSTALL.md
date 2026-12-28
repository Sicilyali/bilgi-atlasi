# Installation

Requirements: Python 3.11+, NumPy, a browser with WebGL 2, about 4 GB of free memory for the full computation. No account, database or GPU is needed.

```
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt      # Linux/macOS: .venv/bin/python
python -I -X utf8 1-cek.py 60000               # records per type; default 60000
.venv/Scripts/python -I -X utf8 2-hesapla.py
python -I -X utf8 ac.py
```

- **Download.** About 690 requests. OpenAlex allows 1,000 list requests a day without a key. If the allowance runs out, run the same command the next day; it continues where it stopped.
- **Key (optional).** Set `OPENALEX_ANAHTAR` as an environment variable. The scripts read the environment, not the `.env` file. Never put a key in a file that is committed.
- **Region names.** After a new computation, clusters may change. Lines marked `ADSIZ` have no hand-written name. Edit `ana-adlar.json`, then run `2-hesapla.py adlar`.
- **Page files.** `2-hesapla.py` writes `veri/tam/` and then runs `parca.py`, which makes `web/veri/`. Coming from 0.9.0 or earlier, run `parca.py` once with the virtual environment: it moves the old `web/veri/` to `veri/tam/` and splits it. The map is not computed again.
- **Institution coordinates.** `3-kurum-konum.py` writes `cografya/kurumlar.geojson` for the planned geographic view.
- **Security.** `ac.py` listens on 127.0.0.1 only, so other devices cannot reach it.
