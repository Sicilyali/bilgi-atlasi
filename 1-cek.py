# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""OpenAlex'ten (CC0) Türkçe tez ve makale örneği indirir → veri/kayit-*.json.gz

Kullanım: python -I -X utf8 1-cek.py [tür başına kayıt, varsayılan 60000]
Yıllara gerçek ağırlıklarıyla dağıtılır. Yarıda kalırsa yeniden çalıştırın, kaldığı yerden sürer.
Yaklaşık 700 istek; anahtarsız günlük hak 1000'dir. Hak biterse ertesi gün yeniden çalıştırın. OPENALEX_ANAHTAR ortam değişkeni varsa kullanılır; anahtar asla dosyaya yazılmaz.
"""
import gzip, http.client, json, math, os, pathlib, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

VERI = pathlib.Path(__file__).resolve().parent / "veri"
ADET = int(sys.argv[1]) if len(sys.argv) > 1 else 60000
class HakBitti(Exception): pass
bitti = False
ALAN = "id,doi,title,publication_year,type,authorships,primary_topic,cited_by_count,primary_location,open_access,abstract_inverted_index,biblio,keywords,referenced_works,is_retracted,updated_date"
BUGUN = time.strftime("%Y-%m-%d")


def iste(**p):
    global bitti
    if bitti: raise HakBitti
    if os.environ.get("OPENALEX_ANAHTAR"):
        p["api_key"] = os.environ["OPENALEX_ANAHTAR"]
    for deneme in range(6):
        try:
            with urllib.request.urlopen("https://api.openalex.org/works?" + urllib.parse.urlencode(p), timeout=90) as r:
                return json.load(r)
        except urllib.error.HTTPError as h:
            bekle = int(h.headers.get("Retry-After") or 5 * (deneme + 1))
            print("  OpenAlex", h.code, "bekle", bekle, flush=True)
            if h.code == 429 and bekle > 300:
                bitti = True; raise HakBitti
            if h.code != 429 and h.code < 500: raise
        except (urllib.error.URLError, http.client.HTTPException, OSError, json.JSONDecodeError) as h:
            print("  bağlantı:", repr(h)[:150], flush=True)
            bekle = 5 * (deneme + 1)
        time.sleep(bekle)
    raise ConnectionError("6 denemede alınamadı")


def sade(r):
    yer = r["primary_location"] or {}
    return dict(id=r["id"], doi=r["doi"], title=r["title"], yil=r["publication_year"], tez=r["type"] == "dissertation", at=r["cited_by_count"],
                yazar=[(a["author"]["display_name"], [i["display_name"] for i in a["institutions"]]) for a in r["authorships"][:12]],
                yid=[((a["author"].get("id") or "").rsplit("/", 1)[-1], (a["author"].get("orcid") or "").rsplit("/", 1)[-1]) for a in r["authorships"][:12]],
                ror=sorted({i["ror"].rsplit("/", 1)[-1] for a in r["authorships"] for i in a["institutions"] if i.get("ror")}),
                atif=[x.rsplit("/", 1)[-1] for x in r["referenced_works"] or []], anahtar=[k["display_name"] for k in (r["keywords"] or [])[:8]],
                cilt=r["biblio"] or {}, geri=bool(r["is_retracted"]), guncel=(r["updated_date"] or "")[:10], alindi=BUGUN,
                konu=r["primary_topic"] and [r["primary_topic"]["field"]["display_name"], r["primary_topic"]["subfield"]["display_name"], r["primary_topic"]["display_name"]],
                kaynak=(yer.get("source") or {}).get("display_name") or "", url=yer.get("landing_page_url"), acik=bool((r["open_access"] or {}).get("is_oa")),
                ozet=" ".join(w for _, w in sorted((p, w) for w, ps in (r["abstract_inverted_index"] or {}).items() for p in ps)))


def dene(is_):
    try: return sayfa(is_)
    except HakBitti: return 0
    except Exception as h: print("atlandı:", is_, repr(h)[:150], flush=True); return 0


def sayfa(is_):
    tur, yil, adet, no = is_
    yol = VERI / f"kayit-{tur}-{yil}-{no:02}.v2.json.gz"   # v1: kaynakçasız eski biçim; 2-hesapla.py varsa v2'yi seçer
    if yol.exists():
        return 0
    d = iste(filter=f"language:tr,type:{tur},has_abstract:true,publication_year:{yil}", sample=adet, seed=2026, page=no, select=ALAN, **{"per-page": 200})["results"]
    gecici = yol.with_suffix(".yarim")
    gecici.write_bytes(gzip.compress(json.dumps([sade(r) for r in d], ensure_ascii=False).encode(), 6))
    gecici.replace(yol)
    return len(d)


def hak_yok(): raise SystemExit('OpenAlex günlük hakkı bitti. Yarın aynı komutu yeniden çalıştırın; inen sayfalar korunur.')


isler = []
VERI.mkdir(exist_ok=True)
for tur in ("dissertation", "article"):
    pl = VERI / f"plan-{tur}-{ADET}.json"
    if not pl.exists():
        try: g = iste(filter=f"language:tr,type:{tur},has_abstract:true", group_by="publication_year")["group_by"]
        except HakBitti: hak_yok()
        pl.write_text(json.dumps({x["key"]: x["count"] for x in g if x["key"].isdigit()}))
    say = json.loads(pl.read_text()); top = sum(say.values())
    print(tur, top, "kayıttan örnek", flush=True)
    for yil, n in say.items():
        adet = min(10000, n, math.ceil(ADET * n / top))
        if adet < 5: continue
        isler += [(tur, yil, adet, i) for i in range(1, math.ceil(adet / 200) + 1)]
v1 = lambda a: (VERI / f"kayit-{a[0]}-{a[1]}-{a[3]:02}.json.gz").exists()
isler.sort(key=lambda a: (v1(a), a[0] != "article"))   # önce hiç inmemişler, sonra kaynakçası eksik makaleler
print(len(isler), "istek", flush=True)
t = time.time(); n = 0
with ThreadPoolExecutor(3) as h:
    for i, a in enumerate(h.map(dene, isler), 1):
        n += a
        if i % 50 == 0: print(i, n, f"{time.time()-t:.0f}s", flush=True)
kalan = sum(not (VERI / f"kayit-{a[0]}-{a[1]}-{a[3]:02}.v2.json.gz").exists() for a in isler)
print("bitti, indirilen kayıt:", n, "| kalan sayfa:", kalan, "| günlük hak bitti, yarın yeniden çalıştırın" if bitti else "")
