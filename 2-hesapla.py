# SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
# SPDX-License-Identifier: AGPL-3.0-only
"""Ham kayıtlardan zihin haritasını hesaplar → veri/tam/ (sayfanın dosyaları: parca.py → web/veri/)

Metin → TF-IDF → LSA (rastgele SVD) → k-ortalama konular → UMAP benzeri yerleşim. Yalnızca numpy kullanır.
Kullanım: .venv/Scripts/python -I -X utf8 2-hesapla.py
KESIN kayıttan sonra komşular yaklaşık aranır (komsu.py), anlam uzayı ve konu merkezleri ORNEK kayıttan çıkarılır; her kayıt yine
haritada ve kendi konusundadır. "yaklasik" sözcüğü bu yolu küçük veride de açar, "kesin" kapatır.
"""
import array, runpy, collections, functools, gc, glob, gzip, html, itertools, json, pathlib, re, shutil, sys, time, unicodedata, zlib
import numpy as np

KOK = pathlib.Path(__file__).resolve().parent
CIKTI = KOK / "veri" / "tam"   # sayfanın dosyalarını parca.py bundan üretir
BOYUT, KONU, ANA, KOMSU = 96, 800, 28, 12
KESIN, ORNEK = 200_000, 250_000
rng = np.random.default_rng(2026)
t0 = time.time(); gc.disable()   # döngülü nesne yok; milyonlarca kaydı tekrar tekrar taramak okumayı üç kat yavaşlatıyordu
if "adlar" in sys.argv:   # yalnızca ana küme adlarını yeniden uygula
    ad = json.loads((KOK / "ana-adlar.json").read_text(encoding="utf-8")); y = CIKTI / "ozet.json"; o = json.loads(y.read_text(encoding="utf-8"))
    for a in o["ana"]: a["ad"], a["en"] = ad.get(a["iz"], [a["ad"]] * 2); print(a["iz"], "→", a["ad"])
    y.write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"); runpy.run_path(str(KOK / "parca.py"))["calistir"](); raise SystemExit
def yaz(*a): print(f"{time.time()-t0:5.1f}s", *a, flush=True)

# ---------- metin ----------
PARCA = lambda: runpy.run_path(str(KOK / "parca.py"))["calistir"]()
katla = runpy.run_path(str(KOK / "dizin.py"))["katla"]
def kucuk(s): return s.replace("İ", "i").replace("I", "ı").lower()
def buyukbas(s): return ("İ" if s[0] == "i" else s[0].upper()) + s[1:] if s else s
def temiz(s):
    s = unicodedata.normalize("NFC", html.unescape(s or "")).replace("i̇", "i").replace("\u0307", "")
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s.replace("\\'", "'").replace('\\"', '"'))).strip()

# Bozuk kodlama: 1254 yazılıp 1252 okunmuş (Eðitim, Saðlýk) ya da UTF-8 iki kez çözülmüş (RenÃ©). Tek bir ð gerçek olabilir (İzlandaca), iki işaret aranır
ESKI = str.maketrans("ýþðÝÞÐ", "ışğİŞĞ")
def _iki(m):
    try: h = m[0].encode("cp1252").decode("utf-8")
    except UnicodeError: return m[0]
    return h if h.isalpha() else m[0]
ESKI_YAZI = str.maketrans("›‹¤⁄", "ıİğĞ")   # eski Türkçe yazı tipi: Kullan›lan, ‹liflkiler, Çal›fima
def onar(s):
    s = re.sub(r"[ÃÄÅ][\u0080-\u00bf€‚ƒ„…†‡ˆ‰Š‹ŒŽ•˜™š›œžŸ]", _iki, s)
    if (re.search(r"[^\W\d_][›¤][^\W\d_]", s) or s.count("‹") != s.count("›")) and not re.search(r"\b(of|the)\b", s):
        s = re.sub(r"(?<=[ıa])fi(?=[mt][ıi])", "ş", re.sub(r"(?<=[^\W\d_])(?<!n)(?<![Ll]i(?=fler))(?:fl)+", "ş", s.translate(ESKI_YAZI)))
    s = re.sub("(?<!Ru)đ", "i", s).replace("Đ", "İ")   # Analđzđ; bu veride Ruđer adı dışında đ hep bozuk i'dir
    s = re.sub(r"(?<=\d)\?(?=\d)", "-", s)
    return s.translate(ESKI) if len(re.findall("[ýþðÝÞÐ]", s)) > 1 and ("ý" in s and "Ý" in s or re.search("[þð]", s)) else s
def baslik_onar(s):   # sondaki dipnot işareti ve tek nokta; "vb.", "L." gibi kısaltmalar ve üç nokta kalır
    s = re.sub(r"\s*(?:\(\s*\*+\s*\)|(?<!\()[*†‡]+|(?<=[^\W\d_]{3})[¹²³])$", "", onar(s)); return re.sub(r"(?:(?<=[^\W\d_]{4})|(?<=\)))\.$", "", s)
for a, b in (("Eðitim, Saðlýk", "Eğitim, Sağlık"), ("RenÃ© Grousset", "René Grousset"), ("Äfsånäläri", "Äfsånäläri"), ("Hafnarfjörður", "Hafnarfjörður"), ("BazÝ TohumlarÝnda", "BazÝ TohumlarÝnda"), ("Iasaýı ýnıversıtetі", "Iasaýı ýnıversıtetі"), ("RÂ’İF", "RÂ’İF"), ("Kullan›lan Baz› ‹liflkiler", "Kullanılan Bazı İlişkiler"), ("‹Türk›", "‹Türk›"), ("Analđzđ", "Analizi"), ("Liflerin Baz› Yap›flma", "Liflerin Bazı Yapışma"), ("Nüfûs ‹nfluenza", "Nüfûs İnfluenza"), ("Neden? Nasıl?", "Neden? Nasıl?"), ("(1908?1923)", "(1908-1923)"), ("HEVÂ”", "HEVÂ”"), ("MÂVERDÃ’NİN", "MÂVERDÃ’NİN"), ("Değerlendirilmesi*", "Değerlendirilmesi"), ("Önemi (*)", "Önemi"), ("Etkisi.", "Etkisi"), ("arpa vb.", "arpa vb."), ("ve sonra...", "ve sonra..."), ("100 cm²", "100 cm²"), ("İncelenmesi¹", "İncelenmesi"), ("Etkisi (Örnek).", "Etkisi (Örnek)")):
    assert baslik_onar(a) == b, (a, baslik_onar(a))

EN = set("the of and in to is was with for on by from an as are were this that study analysis between".split())
TR = set("ve bir ile bu için olarak olan da de üzerine göre arasındaki".split())
BAGLAC = set("ve ile için veya ya da de ki bir olan olarak göre üzerine ait the of and in on for to a an with by from".split())
def dil(s):
    w = kucuk(s).split(); t = sum(x in TR for x in w); e = sum(x in EN for x in w)
    return "en" if e > t else "tr"
# Tümü büyük harfli yazımda I hem ı hem i olabilir. Aynı sözcüğün küçük harfli yazımlarından hangisi yaygınsa o seçilir;
# metinde İ de geçiyorsa yazan ikisini ayırmıştır, o zaman I ancak kanıt çok güçlüyse i olur.
# Adlarda en az üç örnek aranır, Ğ ve Ş de yazanın Türkçe klavye kullandığını gösterir; örnek yoksa ünlü uyumuna bakılır. Ölçümü: docs/METHODS.md
HARF = re.compile(r"[^\W\d_]{2,}")
yazim = {True: {}, False: {}}   # özel ad mı → {ı'sı i yapılmış sözcük: {yazım: sayı}}
def yazim_say(c):
    z = collections.defaultdict(collections.Counter)
    for w, n in c.items():
        if w[1:].islower() and ("ı" in (k := kucuk(w)) or "i" in k): z[k.replace("ı", "i")][k] += n
    return z
def noktala(w, metin, ozel):
    k = kucuk(w); trk = re.search("[İĞŞ]" if ozel else "İ", metin); kat = 20 if trk else 3 if ozel else 1
    if "I" not in w: return k
    for z in (yazim[ozel], yazim[not ozel]):
        c = z.get(k.replace("ı", "i"))
        aday = [(n, x) for x, n in c.items() if len(x) == len(w) and all(a == "I" or kucuk(a) == b for a, b in zip(w, x))] if c else []
        if sum(n for n, _ in aday) >= (3 if ozel else 1):
            n, x = max(aday); return x if n > kat * c.get(k, 0) else k
    ince = re.search("[eöü]", k) and not re.search("[aou]", k)
    return k.replace("ı", "i") if "w" in k or ozel and not trk and ince else k
def baslik_yaz(s, ozel=False, duz=False):
    harf = [c for c in s if c.isalpha()]
    if not harf or sum(c.isupper() for c in harf) < .7 * len(harf): return s
    en = dil(s) == "en" and not re.search("[ğışĞİŞ]", s)
    k = s.lower() if en else kucuk(s if duz else HARF.sub(lambda m: noktala(m[0], s, ozel), s))
    p, ham = (re.split(r"([^\w'’]+)", x) for x in (k, s))
    return "".join(ham[i] if re.fullmatch("[IVX]{2,}", ham[i]) else w if i and not ozel and w in BAGLAC else buyukbas(w) if not en else w[:1].upper() + w[1:] for i, w in enumerate(p))

# Kişi adı: OpenAlex'e dergiler üç ayrı biçimde yazmış: "Soyad, Ad", "Ad;Soyad" ve "Ad SOYAD". Hepsi "Ad Soyad" olur.
# "SOYAD Ad" çevrilmez: örneklerde büyük harfli sözcük sık sık ön ad çıkıyor, çevirmek tahmin olurdu.
# Makalede addan önceki unvan silinir. Tezde unvanlı ad çoğunlukla danışmandır, o kayıttan çıkar.
UNVAN = re.compile(r"^(?:(?:prof|doç|doc|dr|yrd|yard|ydr|ass?s?ist|assst|assoc|öğrt|öğr|ögr|öğretim|gör|grv|arş|araş|ar|uzm|dt|op|vet)(?:\.\s*)|(?:prof|doç|dr|yrd|yard|assist|doktor|profesör|doçent|öğretim|üyesi|elemanı|dt|gör)\s+)+(?=\S)", re.I)
def ad_sirala(s, tez):
    if re.search(r"danışman|üniversite|enstitü", kucuk(s)): return ""
    if re.search(r"\bprof|\bdoçent|\bdoç\b|\bdr\b", kucuk(s)):
        if tez: return ""
        s = re.sub(r"\s*,?\s*\b(?:prof|doç|dr|yrd)\.?$", "", UNVAN.sub("", s), flags=re.I)
        if re.search(r"\b(?:prof|doç|dr)\b", kucuk(s)): return ""   # unvan ortadaysa birkaç kişi tek ada yazılmıştır
    elif not tez: s = UNVAN.sub("", s)
    s = re.sub(r"\s*;\s*\?$", "", s).strip(" ,;*")
    if re.fullmatch(r"[^\W\d_][^\d,;()/&]*;\s*[^\W\d_]+", s): s = re.sub(r"\s*;\s*", " ", s)
    m = re.fullmatch(r"([^\W\d_][^\d,;()/&]*),\s*([^\W\d_][^\d,;()/&]*)", s)
    if m and max(len(x.split()) for x in m.groups()) <= 3: s = f"{m[2].strip()} {m[1].strip()}"
    return "" if not re.search(r"[^\W\d_]", s) or katla(s) in ("bilinmiyor", "belirlenecek", "editorden", "masterstudent") else s
def ad_yaz(s):   # yalnızca soyadı büyük yazılmışsa o sözcükler de düzelir; TM, SM gibi ünlüsüz kısaltmalar kalır
    t = baslik_yaz(s, True)
    return t if t != s else re.sub(r"[^\W\d_]{2,}", lambda m: baslik_yaz(m[0], True) if m[0].isupper() and re.search("[aeıioöuü]", kucuk(m[0])) and not (len(m[0]) == 2 and "I" in m[0]) else m[0], s)
for a, tez, b in (("Karagülle, Hulki", 0, "Hulki Karagülle"), ("Can Rauf;Güler", 0, "Can Rauf Güler"), ("AKTAŞ, Erkan; ?", 0, "Erkan AKTAŞ"), ("Arş. Gör. Dt. Hakan Arslan", 0, "Hakan Arslan"), ("Yrd.Doç.Dr. Ali Er", 0, "Ali Er"), ("Yard. Doç. Dr. Ali Er", 0, "Ali Er"), ("Ali Er Dr. Can Ak", 0, ""), ("Prof. Dr. Ali Er", 1, ""), (",", 0, ""), ("Arda Uzman", 0, "Arda Uzman"), ("Ar Can", 0, "Ar Can"),
                  ("Güngör, Mehmet, Emin", 0, "Güngör, Mehmet, Emin"), ("YALÇIN Osman", 0, "YALÇIN Osman"), ("Berrin Karslı (Tuna)", 0, "Berrin Karslı (Tuna)")):
    assert ad_sirala(a, tez) == b, (a, ad_sirala(a, tez), b)

UNI = {"Mi̇lli̇ Eği̇ti̇m Bakanliği": "Millî Eğitim Bakanlığı", "Milli Eğitim Bakanliği": "Millî Eğitim Bakanlığı", "Usak": "Uşak", "Bartin": "Bartın",
       "Cukurova": "Çukurova", "Inonu": "İnönü", "Ataturk": "Atatürk", "Yildiz": "Yıldız", "Istanbul": "İstanbul", "Izmir": "İzmir", "Uludag": "Uludağ", "AYBU": "Ankara Yıldırım Beyazıt Üniversitesi",
       "Technical": "Teknik", "Commerce": "Ticaret", "Fine Arts": "Güzel Sanatlar", "of Applied Sciences": "Uygulamalı Bilimler", "Health and Technology": "Sağlık ve Teknoloji", "Ministry of Health": "Sağlık Bakanlığı"}
UNI |= {"Atilim": "Atılım", "Coruh": "Çoruh", "Eskisehir": "Eskişehir", "29 Mayis": "29 Mayıs", "Kutahya Saglik": "Kütahya Sağlık", "FSM Vakif": "Fatih Sultan Mehmet Vakıf", "Waqf": "Vakıf", "Middle East Technical": "Orta Doğu Teknik",
        "Adana Science and Technology": "Adana Bilim ve Teknoloji", "University of Economics": "Ekonomi Üniversitesi", "TOBB University of Economics and Technology": "TOBB Ekonomi ve Teknoloji Üniversitesi", "University of Health Sciences": "Sağlık Bilimleri Üniversitesi",
        "University of Turkish Aeronautical Association": "Türk Hava Kurumu Üniversitesi", "National Defence": "Milli Savunma", "Cappadocia": "Kapadokya", "Istinye": "İstinye", "Topkapi": "Topkapı", "Ibn Haldun": "İbn Haldun", "European University of Lefke": "Lefke Avrupa Üniversitesi", "University Hospital": "Üniversitesi Hastanesi"}
def turkce(ad):
    for a in sorted(UNI, key=len, reverse=True): ad = ad.replace(a, UNI[a])
    ad = re.sub(r"[UÜ]niversit(y|esi)\b", "Üniversitesi", ad)
    return re.sub(r"Üniversitesi (Uygulamalı Bilimler)", r"\1 Üniversitesi", ad)
OZEL = {"Kyrgyz-Türkish Manas Üniversity": "Kırgızistan-Türkiye Manas Üniversitesi", "Muğla Sıtkı Koçman University": "Muğla Sıtkı Koçman Üniversitesi", "Istanbul Atlas University": "Atlas Üniversitesi",
        "Istiklal University of Science and Technology": "Kahramanmaraş İstiklal Üniversitesi", "Ahmet Yesevi University": "Ahmet Yesevi Üniversitesi"}
# Türkiye'deki kurumlar (3-kurum-konum.py): yalnızca bunların adı Türkçeleştirilir, yabancı kurumlar özgün adıyla kalır
YER = {}
for o in json.loads((KOK / "cografya" / "kurumlar.geojson").read_text(encoding="utf-8"))["features"]:
    a = turkce(temiz(o["properties"]["ad"])); e = YER.get(katla(a), ""); YER[katla(a)] = max(a, e, key=lambda x: sum(c in "çğıöşüÇĞİÖŞÜâîû" for c in x))
@functools.lru_cache(None)
def kurum(ad):
    ad = temiz(ad); aves = re.search(r"\bAVES[Iİ]S", ad, re.I)
    if re.search(r"dergipark|zenodo|^issn|congress|kongre|pubmed|doaj|crossref|journal|dergi", ad, re.I): return ""
    m = re.search(r"\((.*(?:niversit|Fırat).*)\)", ad)
    if m: ad = m[1]
    ad = re.sub(r"\s*[-–]?\s*AVES[Iİ]S.*$|/.*$|,? ?(Academic Data Management System|Institutional (Repository|Archive).*|Academic Open Archive.*|Open Access.*|Repository|Research Information System|Kurumsal A.*|Açık Erişim.*|Rectorate)$", "", ad, flags=re.I).strip()
    t = turkce(ad); k = katla(t)
    if ad in OZEL: ad = OZEL[ad]
    elif k in YER: ad = YER[k]
    elif aves or re.search(r"[UÜ]niversitesi|Enstitü|Bakanl|Kurum|Hastane", ad): ad = t
    return ad if re.search(r"niversit|Enstitü|Bakanl|Kurum|Hastane", ad) else ""

# sekiz bilim alanı; sıra web/harita.js içindeki ALAN ile aynıdır
def alan_no(r):
    a, t = r["alan"], r["alt"]
    if a in ("Medicine", "Nursing", "Dentistry", "Health Professions", "Pharmacology, Toxicology and Pharmaceutics", "Neuroscience", "Immunology and Microbiology"): return 3
    if t in ("Education", "Developmental and Educational Psychology"): return 2
    if t in ("Visual Arts and Performing Arts", "Music", "Architecture", "Museology", "Conservation"): return 7
    if a == "Arts and Humanities": return 5
    if a in ("Agricultural and Biological Sciences", "Veterinary", "Environmental Science"): return 6
    if a in ("Physics and Astronomy", "Chemistry", "Mathematics", "Earth and Planetary Sciences", "Biochemistry, Genetics and Molecular Biology"): return 4
    if a in ("Engineering", "Computer Science", "Energy", "Materials Science", "Chemical Engineering"): return 0
    return 1   # toplum, ekonomi, işletme, psikoloji

class Kayit:   # sözlük gibi okunur, sözlükten beş kat az yer tutar
    __slots__ = "b oz yz k ks id doi ref anh c geri alindi d u yil tez at ac alan alt konu h y".split()
    def __init__(s, **a):
        for k, v in a.items(): setattr(s, k, v)
    def __getitem__(s, k): return zlib.decompress(s.oz).decode() if k == "o" else getattr(s, k)   # özet bellekte sıkıştırılmış durur
    def __setitem__(s, k, v): setattr(s, k, v)
yaz("ham kayıtlar okunuyor")
kayit, gorulen, kim = [], {}, {}   # kim: OpenAlex kimliği → sıra (yinelenenler tutulan kayda bağlanır)
sayac = collections.Counter()
ham_soz = {True: collections.Counter(), False: collections.Counter()}
dosya = {f.name.replace(".v2", ""): f for f in sorted((KOK / "veri").glob("kayit-*.json.gz"), key=lambda f: ".v2" in f.name)}   # v2 varsa o geçerli
if not dosya: raise SystemExit("Ham veri yok. Önce 1-cek.py çalıştırın.")
for f in (dosya[k] for k in sorted(dosya)):
    for r in json.loads(gzip.open(f).read()):
        b = temiz(r["title"]); anahtar = re.sub(r"\W", "", katla(b))
        sayac["indirilen"] += 1; doi = (r["doi"] or "").lower().removeprefix("https://doi.org/")
        if r["id"] in kim: continue
        es = next((gorulen[x] for x in (anahtar, doi) if x and x in gorulen), None)
        if es is not None: kim[r["id"]] = es; sayac["yinelenen"] += 1; continue
        if len(b) < 12 or len(re.findall(r"[^\W\d]", b)) < .6 * len(b) or not r["konu"]: sayac["eksik"] += 1; continue
        ozet = temiz(r["ozet"])[:3000]; ham_soz[False].update(HARF.findall(b)); ham_soz[False].update(HARF.findall(ozet[:1500]))
        if dil(b) == "en" and dil(ozet) == "en": sayac["ingilizce"] += 1; continue   # OpenAlex Türkçe demiş ama metin İngilizce
        url = r["doi"] or r["url"] or r["id"]
        if not re.match(r"https?://", url): url = r["id"]
        kim[r["id"]] = gorulen[anahtar] = len(kayit)
        if doi: gorulen[doi] = len(kayit)
        yk = r.get("yid") or [("", "")] * len(r["yazar"])
        yz = [(temiz(y), *k) for (y, _), k in zip(r["yazar"], yk) if y]
        yz = [(a, *y[1:]) for y in yz if (a := ad_sirala(onar(y[0]), r["tez"]))]; ham_soz[True].update(w for y in yz for w in HARF.findall(y[0]))
        kk = kurum(r["kaynak"]); kurs = list(dict.fromkeys(k for _, i in r["yazar"] for x in i if (k := kurum(x)))) or ([kk] if kk else []); kur = kurs[0] if kurs else ""
        ortak = [sys.intern(x) for x in r["konu"][:3]]; c = r.get("cilt") or {}
        kayit.append(Kayit(b=b, oz=zlib.compress(ozet.encode(), 1), yz=yz, k=kur, ks=kurs, id=r["id"].rsplit("/", 1)[-1], doi=doi, ref=None if r.get("atif") is None else array.array("q", [int(x[1:]) for x in r["atif"]]), anh=[sys.intern(x) for x in r.get("anahtar") or []], c=tuple(c.get(x) or "" for x in ("volume", "issue", "first_page", "last_page")), geri=r.get("geri", False), alindi=sys.intern(r.get("alindi", "")), d="" if kk or "AVES" in r["kaynak"].upper() else temiz(r["kaynak"]), u=url,
            yil=r["yil"], tez=r["tez"], at=r["at"], ac=r["acik"], alan=ortak[0], alt=ortak[1], konu=ortak[2]))
yazim = {o: yazim_say(c) for o, c in ham_soz.items()}
# Harfi "?" olmuş başlıklar (Ö?retmen, Adana?da): sözcük, derlemdeki yaygın yazımından bulunur; tek ve açık bir aday yoksa olduğu gibi kalır
sozluk = collections.Counter()
for w, n in ham_soz[False].items(): sozluk[kucuk(w)] += n
del ham_soz, gorulen
def aday(w, yli):   # yli: aynı yazılarda i de y olmuştur (Müzyk E?ytymy)
    if w.count("?") > 4 or w.count("y") > 7 or len(w) < 4: return None
    x = re.sub(r"[gscouı]\?", lambda m: dict(zip("gscouı", "ğşçöüi"))[m[0][0]], w)   # eg?itim: işareti ayrı yazılmış harf
    if x != w and sozluk[x] >= 10: return x
    c = {"".join(x) for x in itertools.product(*[("ğ", "ş", "ı", "i") + (("",) if w[i - 1] == "i" else ()) if h == "?" else ("y", "i") if yli and h == "y" else (h,) for i, h in enumerate(w)])}
    l = sorted(((sozluk[x], x) for x in c), reverse=True)[:2]; return l[0][1] if l[0][0] >= 10 and (len(l) < 2 or l[0][0] >= 5 * l[1][0]) else None
def soru_onar(s):
    if not re.search(r"[^\W\d_]\?[^\W\d_]", s): return s
    bozuk = lambda k: (a := aday(k, True)) and a != k and sozluk[a] >= 20 * (sozluk[k] + 1)
    yli, en = any(bozuk(k) for k in re.findall(r"[^\W\d_]*y[^\W\d_]*", kucuk(s))), dil(s) == "en"
    if re.search(r"i\?[bcçdfgğhjklmnprsştvyz]", s): s = re.sub(r"i\?(?=\s|$)(?<!mi\?)", "i", s)
    def coz(m):
        w = m[0]; k = kucuk(w)
        if "?" not in w and not (yli and "y" in k and bozuk(k)): return w
        a = aday(k, yli)
        if a is None and "?" in w:
            if e := re.fullmatch(r"([^\W\d_]{2,})\?(s|[dt][ae]n?|n?[iıuü]n|y[ae]|n[ae])|(Kur)\?(an)", w, re.I): return (e[1] or e[3]) + "'" + (e[2] or e[4])
            return re.sub(r"(?<=i)\?(?=[a-zçğöşü])" if en else r"(?<=i)\?(?=[bcçdfgğhjklmnprsştvyz])", "", re.sub(r"^I\?(?=[a-zçğöşü])", "İ", w))   # i?le: noktası ayrı yazılmış i
        return w if a is None else a.replace("i", "İ").upper() if w.replace("?", "").isupper() else a if w[0] == kucuk(w[0]) else buyukbas(a)
    return re.sub(r"[^\W\d_]+(?:\?[^\W\d_]+)*", coz, s)
for r in kayit:
    r["h"] = baslik_yaz(r["b"], duz=True)   # hesap düz yazımla yapılır: yazım kuralı iyileşince kümeler ve elle verilen adlar yerinde kalsın
    r["b"], r["d"] = baslik_onar(baslik_yaz(soru_onar(onar(r["b"])))), baslik_yaz(onar(r["d"])); r["yz"] = [(ad_yaz(y[0]), *y[1:]) for y in r["yz"]]; r["y"] = [y[0] for y in r["yz"]]
N = len(kayit); sayac["haritada"] = N; yaz(N, "kayıt", dict(sayac))
if "olcum" in sys.argv:   # arama ölçümünün etiketleri için başlık, tam özet ve anahtar sözcükler; yalnızca yerelde kalır (veri/)
    (KOK / "veri" / "olcum-metin.json").write_text(json.dumps([[r["b"], r["o"], r["anh"], [r["alan"], r["alt"], r["konu"]]] for r in kayit], ensure_ascii=False), encoding="utf-8"); raise SystemExit
if "gruplar" in sys.argv:   # yalnızca alan renklerini yeniden uygula, sonra adalara yerleştir
    y = CIKTI / "ozet.json"; o = json.loads(y.read_text(encoding="utf-8")); d = bytearray((CIKTI / "dugum.bin").read_bytes())
    assert o["n"] == N and json.loads((CIKTI / "baslik.json").read_text(encoding="utf-8"))["b"] == [r["b"] for r in kayit], "veri değişmiş, tam hesap gerekir"
    g = np.array([alan_no(r) for r in kayit], np.uint8); d[-2 * N:-N] = g.tobytes(); e = np.frombuffer(d, "<u2", N, (N + len(o["konu"]) + len(o["ana"])) * 8 + N * 32)
    for h, k in enumerate(o["konu"]): k["g"] = int(np.bincount(g[e == h], minlength=8).argmax())
    (CIKTI / "dugum.bin").write_bytes(d); y.write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"); print(np.bincount(g))
    runpy.run_path(str(KOK / "adalar.py")); raise SystemExit
# ---------- metin dosyaları: başlık, yazar, kurum, ayrıntı ----------
kur = [k for k, _ in collections.Counter(k for r in kayit for k in r["ks"][:6]).most_common()]; ki = {k: i for i, k in enumerate(kur)}
HEDEF = CIKTI   # tam hesap önce veri/tam.yeni içine yazar: yarıda kesilirse eski harita durur
J = lambda ad, v: (HEDEF / ad).write_text(json.dumps(v, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
def bin_yaz(ad, *d): (HEDEF / ad).write_bytes(b"".join(x.tobytes() for x in d))
def kisalt(s, m=280): return s if len(s) <= m else s[:m].rsplit(" ", 1)[0].rstrip(",;:.") + "…"
def doi_ozet(d):   # web/arama.js içindeki doiOzet ile aynı (FNV-1a)
    h = 0x811c9dc5
    for b in d.lower().encode(): h = (h ^ b) * 0x01000193 & 0xffffffff
    return h
def defter_yaz(): return runpy.run_path(str(KOK / "defter.py"))["yaz"]([r["id"] for r in kayit], time.strftime("%Y-%m-%d"), HEDEF)   # izlenen konular: kayıt veri kümesine ne zaman girdi
def metin_yaz():
    bin_yaz("doi.bin", np.array([doi_ozet(r["doi"]) if r["doi"] else 0 for r in kayit], "<u4"))   # DOI ile arama; tam DOI ayrinti dosyasından doğrulanır
    bin_yaz("kimlik.bin", np.array([int(r["id"][1:]) for r in kayit], "<f8"))   # OpenAlex W numarası: kaydedilenler ve bağlantılar veri yenilenince de bozulmaz
    J("baslik.json", dict(b=[r["b"] for r in kayit], y=["; ".join(r["y"][:3]) + (" ve diğerleri" if len(r["y"]) > 3 else "") for r in kayit], k=[[ki[k] for k in r["ks"][:6]] for r in kayit]))
    # yazar tablosu: OpenAlex yazar kimliğiyle; kimliği olmayan yazar eşleştirilmez
    yt, yi, ym = [], {}, []
    for r in kayit:
        s_ = []
        for ad, kimlik, orcid in r["yz"]:
            if not kimlik: continue
            if kimlik not in yi: yi[kimlik] = len(yt); yt.append([ad, kimlik, orcid])
            s_.append(yi[kimlik])
        ym.append(s_)
    J("yazar.json", dict(yazar=yt, kayit=ym))
    for a in range(0, N, 200):
        J(f"ayrinti/{a//200}.json", [dict(o=kisalt(re.sub(r"^(öz|özet|abstract)[\s:.]+", "", onar(r["o"]), flags=re.I)), u=r["u"], d=r["d"], y=r["y"][:12], i=r["id"], a=r["anh"], n=None if r["ref"] is None else len(r["ref"]), **({"doi": r["doi"]} if r["doi"] else {}),
            c=r["c"]) for r in kayit[a:a+200]])
    yaz("arama dizini: %d kök, %d gönderi" % runpy.run_path(str(KOK / "dizin.py"))["yaz"](((r["b"], r["anh"], r["o"]) for r in kayit), katla, kucuk, HEDEF))
if "metin" in sys.argv:   # yalnızca metinleri yeniden yaz; yerleşim, konular ve benzerlik değişmez
    o = json.loads((CIKTI / "ozet.json").read_text(encoding="utf-8")); eski = [r["i"] for q in range((o["n"] + 199) // 200) for r in json.loads((CIKTI / "ayrinti" / f"{q}.json").read_text(encoding="utf-8"))]
    assert eski == [r["id"] for r in kayit], "veri değişmiş, tam hesap gerekir"
    metin_yaz(); o["kurum"] = kur; o["bilgi"]["eklendi"] = defter_yaz(); J("ozet.json", o); yaz("metinler yazıldı"); PARCA(); raise SystemExit
# gerçek atıflar: yalnızca iki ucu da haritada olanlar çizilebilir
atif = sorted({(i, j) for i, r in enumerate(kayit) for x in r["ref"] or [] if (j := kim.get(f"https://openalex.org/W{x}")) is not None and j != i}); del kim
yaz(len(atif), "harita içi atıf;", sum(len(r["ref"] or []) for r in kayit), "toplam kaynakça kaydı;", sum(r["ref"] is not None for r in kayit), "kayıtta kaynakça alanı alındı")

DUR = set(katla(x) for x in """ve bir ile bu icin olarak olan da de daha cok en gibi kadar sonra once ancak ise her hem veya ya ki ne o iki uc tum bazi gore uzerine uzerinde arasinda
arasindaki tarafindan olup oldugu olduğunu olmak edilmis edilmistir edilen eden etmek yapilan yapilmis yapilmistir calisma calismada calismanin arastirma arastirmada arastirmanin arastirmanın sonuc sonucunda sonuclar sonuclari
incelenmesi incelenmis incelenmistir amac amaci amaciyla amaclanmistir belirlenmistir belirlenmesi degerlendirilmesi etkisi etkileri etkisinin bulunmustur tespit elde kullanilarak kullanilan kullanilmistir yontem yontemi analiz analizi
ornegi tez tezi universitesi yuksek lisans doktora bolum bolumde ilk ikinci farkli yer alan sekilde bagli onemli genel yeni turkiye turkiyede turkiyenin turk bakimindan acisindan acidan ilgili iliskin iliskisi iliskinin gorulmustur
vardir yoktur olmustur olmasi degildir ayrica bunun buna bunlar bunlarin sahip uygulanan uygulama uygulamalari arastirilmasi karsilastirilmasi donemi donem yillari yili yil arasi adli kitap dair bakis yaklasim model modeli ozellikleri ozelliklerinin cesitli bazı ilinde ili ilcesi hakkinda ornek
the of and in to is was with for on by from an as are were this that study analysis between it be or at which have has been not their its can also these results used using effect effects research turkey turkish university thesis
""".split())
KEL = re.compile(r"[^\W\d_]{3,}")
def kok(k): return sys.intern(k[:6])
DURK = {kok(k) for k in DUR if len(k) >= 6} | {k for k in DUR if len(k) < 6}
@functools.lru_cache(1_000_000)
def kok_bul(w):
    k = katla(w)
    return kok(k) if k not in DUR and kok(k) not in DURK else None
def kelime(s):
    for w in KEL.findall(s):
        k = kok_bul(w)
        if k: yield k, w

yuzey = collections.defaultdict(collections.Counter); bkok = []; tno, tk, tn, boy = {}, array.array("i"), array.array("i"), array.array("i")   # terim numarası; kayıtların terimleri, sayıları, uzunlukları
for r in kayit:
    c = collections.Counter(); bk = []; o = r["o"]
    en = dil(r["h"]) == "en"
    for k, w in kelime(r["h"]):
        c[k] += 3; bk.append(k)
        if not en: yuzey[k][kucuk(w)] += 1 if w.isupper() else 20   # COVID → covıd yanlışı: büyük harfli yazım yalnızca başka örnek yoksa belirler
    if not (dil(o) == "en" and dil(r["h"]) == "tr"):
        for k, _ in kelime(o[:2500]): c[k] += 1
    for k, _ in kelime(" ".join(r["anh"])): c[k] += 1
    c["§" + r["alan"]] = 3; c["§§" + r["alt"]] = 3; c["§§§" + r["konu"]] = 2
    for k, n in c.items(): tk.append(tno.setdefault(k, len(tno))); tn.append(n)
    boy.append(len(c)); bkok.append(bk)
yaz("sözcükler sayıldı")
YENI = CIKTI.with_name("tam.yeni")
if YENI.exists(): shutil.rmtree(YENI)
(YENI / "ayrinti").mkdir(parents=True); HEDEF = YENI; metin_yaz()
refli = np.array([r["ref"] is not None for r in kayit])
for r in kayit: r.oz = r.yz = r.y = r.ref = r.anh = r.c = r.u = r.d = r.h = None   # bundan sonrası sayılarla sürer
kok_bul.cache_clear(); yaz("metinler yazıldı")
tk, tn, boy = (np.frombuffer(x, np.int32) for x in (tk, tn, boy))
EN_AZ = max(8, N // 14000)   # terim sayısı veriyle birlikte büyümesin: sayfaya da iner
df = np.bincount(tk).tolist(); terim = [k for k, j in tno.items() if EN_AZ <= df[j] < .12 * N or (k[0] == "§" and df[j] > 3)]; V = len(terim)
idf = np.array([np.log(N / df[tno[k]]) for k in terim], np.float32)
yer = np.full(len(tno), -1, np.int32); yer[[tno[k] for k in terim]] = np.arange(V)
sut = yer[tk]; m = sut >= 0; sat = np.repeat(np.arange(N, dtype=np.int32), boy)[m]; sut, tn = sut[m], tn[m]; del tk, tno, m, yer
deg = np.empty(len(sut), np.float32); kare = np.zeros(N)
def agirlik(a): return (1 + np.log(tn[a:a+2**24])) * idf[sut[a:a+2**24]].astype(float)
for a in range(0, len(sut), 2**24): kare += np.bincount(sat[a:a+2**24], agirlik(a) ** 2, N)
bos = np.flatnonzero(kare == 0); kare[bos] = 1; kare = np.sqrt(kare)
for a in range(0, len(sut), 2**24): deg[a:a+2**24] = agirlik(a) / kare[sat[a:a+2**24]]
if len(bos): w = np.searchsorted(sat, bos); sat, sut, deg = np.insert(sat, w, bos), np.insert(sut, w, 0), np.insert(deg, w, 1)   # terimi kalmayan kayıt
del tn, kare; yaz(V, "terim,", len(deg), "değer")
YAKLASIK = "kesin" not in sys.argv and (N > KESIN or "yaklasik" in sys.argv)
orn = np.sort(rng.choice(N, ORNEK, replace=False)) if YAKLASIK and N > ORNEK else None   # anlam uzayı ve konu merkezleri bu kayıtlardan

def carp(ix, jx, v, X, n):
    """Seyrek çarpım: çıktı[ix] += v * X[jx]; ix sıralı."""
    Y = np.zeros((n, X.shape[1]), np.float32)
    kes = np.unique(np.concatenate([[0], np.searchsorted(ix, ix[np.arange(0, len(ix), 200000)]), [len(ix)]]))
    for a, b in zip(kes[:-1], kes[1:]):
        bas = np.flatnonzero(np.r_[True, np.diff(ix[a:b]) > 0])
        Y[ix[a:b][bas]] = np.add.reduceat(v[a:b, None] * X[jx[a:b]], bas, axis=0)
    return Y
A = lambda X: carp(sat, sut, deg, X, N)
if orn is None: os_, oj, ov, ON = sat, sut, deg, N
else: y_ = np.full(N, -1, np.int32); y_[orn] = np.arange(len(orn)); m = y_[sat] >= 0; os_, oj, ov, ON = y_[sat[m]], sut[m], deg[m], len(orn); del y_, m
s2 = np.argsort(oj, kind="stable"); ts, tj, tv = oj[s2], os_[s2], ov[s2]; del s2
Ao = lambda X: carp(os_, oj, ov, X, ON)
At = lambda X: carp(ts, tj, tv, X, V)
Q = rng.standard_normal((V, BOYUT + 12)).astype(np.float32)
for _ in range(5): Q = np.linalg.qr(At(Ao(Q)))[0]
_, _, W = np.linalg.svd(Ao(Q), full_matrices=False); del os_, oj, ov, ts, tj, tv
Vt = Q @ W[:BOYUT].T                               # terim vektörleri
Z = A(Vt); Z /= np.linalg.norm(Z, axis=1, keepdims=True) + 1e-9
yaz("LSA bitti")

# ---------- komşular ve konular ----------
# LSA geneli, taslak (count-sketch) ortak kelimeleri yakalar; ikisinin birleşimi daha isabetli
KM = runpy.run_path(str(KOK / "komsu.py")); taslak = KM["Taslak"](sat, sut, deg, V, N, np.array([k[0] != "§" for k in terim]), rng)
def merkezle(X, k, r=np.random.default_rng(7)):   # hücreler: örnekten hızlı k-ortalama, sonra bütün kayıtlar
    Y = X[r.choice(len(X), min(len(X), 100 * k), replace=False)]; C = Y[r.choice(len(Y), k, replace=False)]
    for _ in range(12):
        e = ata(Y, C)[0]; M = np.stack([np.bincount(e, Y[:, q], k) for q in range(Y.shape[1])], 1).astype(np.float32); b = np.linalg.norm(M, axis=1) < 1e-6; M[b] = Y[r.choice(len(Y), b.sum())]; C = M / np.linalg.norm(M, axis=1, keepdims=True)
    return ata(X, C)[0], C
def ata(X, C, haric=None):
    """her satırın en yakın merkezi ve benzerliği, dilim dilim"""
    e, v, d = np.empty(len(X), np.int64), np.empty(len(X), np.float32), 200_000 * KONU // max(KONU, len(C))
    for a in range(0, len(X), d):
        S = X[a:a+d] @ C.T
        if haric is not None: S[np.arange(len(S)), haric[a:a+d]] = -1
        e[a:a+d] = S.argmax(1); v[a:a+d] = S.max(1)
    return e, v
if YAKLASIK:
    kom = KM["yaklasik"](Z, taslak, KOMSU, merkezle, yaz=yaz); q = np.sort(np.random.default_rng(11).choice(N, min(N, 1000), replace=False)); d = KM["kesin"](Z, taslak, KOMSU, q)
    isabet = float(np.mean([len(set(a) & set(b)) / KOMSU for a, b in zip(kom[q].tolist(), d.tolist())])); yaz(f"yaklaşık komşular: {len(q)} kayıtlık örnekte kesin aramayla %{100 * isabet:.1f} aynı")
else: kom = KM["kesin"](Z, taslak, KOMSU); isabet = 1.
del sat, sut, deg, taslak; yaz("komşular bitti")

def kort(X, k, w=None, tur=40):
    C = X[rng.choice(len(X), 1)]
    enb = X @ C[0]
    for _ in range(k - 1):
        d = (np.clip(1 - enb, 0, None) ** 2 * (1 if w is None else w)).astype(float)
        C = np.vstack([C, X[rng.choice(len(X), p=d / d.sum())]]); enb = np.maximum(enb, X @ C[-1])
    for _ in range(tur):
        e = (X @ C.T).argmax(1); Y = X if w is None else X * w[:, None]; M = np.stack([np.bincount(e, Y[:, q], k) for q in range(X.shape[1])], 1).astype(np.float32)
        bos = np.linalg.norm(M, axis=1) < 1e-6; M[bos] = X[rng.choice(len(X), bos.sum())]
        C = M / np.linalg.norm(M, axis=1, keepdims=True)
    return (X @ C.T).argmax(1), C
if orn is None: etk, C = kort(Z, KONU)
else: C = kort(Z[orn], KONU)[1]; etk = ata(Z, C)[0]
say = np.bincount(etk, minlength=KONU)
ana, D = kort(C, ANA, np.sqrt(say).astype(np.float32))
yaz("konular bitti, boyutlar", np.percentile(say, [0, 25, 50, 75, 100]))

# ---------- adlar ----------
def goster(k):
    c = yuzey[k]
    if not c: return ""
    en = max(c.values())
    return min((w for w, n in c.items() if n >= .2 * en), key=lambda w: (len(w), -c[w]))
dt = collections.Counter(k for b in bkok for k in set(b))
yaygin = collections.Counter()   # sözcük kaç konuda sık geçiyor; ayırt ediciler öne çıksın
def konu_adi(ids, n, ayirt=False):
    c = collections.Counter(k for i in ids for k in set(bkok[i]))
    puan = {k: m * np.log(N / dt[k]) ** 1.2 * (np.log(KONU / max(1, yaygin[k])) ** 1.5 if ayirt else 1) for k, m in c.items() if m > 1 and len(goster(k)) > 3}
    sec = []
    for k in sorted(puan, key=lambda k: (-puan[k], k)):   # eşit puanda sıra çalıştırmaya göre değişmesin
        g = goster(k)
        if not any(katla(g)[:4] == katla(x)[:4] for x in sec) or not ayirt: sec.append(g)
        if len(sec) == n: break
    return sec
uye = [np.flatnonzero(etk == h) for h in range(KONU)]
for u in uye:
    c = collections.Counter(k for i in u for k in set(bkok[i])); yaygin.update(k for k, m in c.items() if m >= max(2, .06 * len(u)))
hub_ad = [konu_adi(u, 3, True) for u in uye]
elle = KOK / "ana-adlar.json"   # ana kümelere elle verilen adlar; kümeler değişirse yeniden yazılmalı
elle = json.loads(elle.read_text(encoding="utf-8")) if elle.exists() else {}
ana_ad, ana_iz = [], []
for a in range(ANA):
    ids = np.concatenate([uye[h] for h in np.flatnonzero(ana == a)]); k = konu_adi(ids, 8); iz = " ".join(k[:4]); ana_iz.append(iz)
    ana_ad.append(elle.get(iz) or [" · ".join(k[:2])] * 2); yaz(f"  {len(ids):5} {iz!r}", k[4:], ana_ad[-1] if iz in elle else "ADSIZ", collections.Counter(kayit[i]["alt"] for i in ids).most_common(2))

# ---------- yerleşim: kayıtlar + konu düğümleri + ana düğümler ----------
G = KONU + np.arange(ANA)
hs = C @ C.T; np.fill_diagonal(hs, -1); hk = np.argsort(-hs, 1)[:, :4]
# konuları, kayıtları birbirine ne kadar bağlıysa o kadar yakın yerleştir
W = np.bincount(np.repeat(etk, KOMSU).astype(np.int64) * KONU + etk[kom.ravel()], minlength=KONU * KONU).reshape(KONU, KONU).astype(float)
W = (W + W.T) / np.sqrt(np.outer(say + 5, say + 5)); np.fill_diagonal(W, 0); W *= 1 + .8 * (ana[:, None] == ana[None])
wk = np.argsort(-W, 1)[:, :10]; e1 = np.repeat(np.arange(KONU), 10); e2 = wk.ravel(); ew = W[e1, e2]; ew = np.clip(ew / np.repeat(W[np.arange(KONU), wk[:, 0]] + 1e-9, 10), .03, 1)
pc = np.linalg.svd(D - D.mean(0), full_matrices=False)[2][:2]
X = (C - D.mean(0)) @ pc.T; X = X / X.std(0) * 6 + rng.normal(0, .3, X.shape)
a_, b_ = 1.2, .9; TUR = 1500
for tur in range(TUR):
    lr = 1 - tur / TUR; m = rng.random(len(ew)) < ew; i, j = e1[m], e2[m]
    d = X[i] - X[j]; r2 = (d * d).sum(1) + 1e-6
    g = np.clip(-2 * a_ * b_ * r2 ** (b_ - 1) / (1 + a_ * r2 ** b_), -4, 4)[:, None] * d
    ii = np.tile(i, 5); jj = rng.integers(0, KONU, len(ii)); q = X[ii] - X[jj]; r2 = (q * q).sum(1) + 1e-3
    h = np.clip((2 * b_ / (r2 * (1 + a_ * r2 ** b_)))[:, None] * q, -4, 4)
    F = np.stack([np.bincount(i, g[:, k], KONU) - np.bincount(j, g[:, k], KONU) + np.bincount(ii, h[:, k], KONU) for k in (0, 1)], 1)
    X += lr * np.clip(F, -4, 4) * .4
# Obsidian tarzı: konular çarpışmayan diskler, kayıtlar kendi konusunun çevresinde
X -= np.median(X, 0); X /= np.abs(X).max(); X = np.sign(X) * np.abs(X) ** .75
R = .0052 * np.sqrt(say) + .008; ij = np.repeat(np.arange(KONU), 4); jj = hk.ravel(); gb = hs[ij, jj].clip(.05)[:, None]
for tur in range(900):
    F = np.zeros_like(X); d = X[jj] - X[ij]; u = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    cek = d / u * np.clip(u - (R[ij] + R[jj])[:, None] * 1.25, 0, .3) * gb * .06; np.add.at(F, ij, cek); np.add.at(F, jj, -cek)
    M = np.stack([np.bincount(ana, X[:, k] * say, ANA) / np.bincount(ana, say, ANA) for k in (0, 1)], 1)
    F += (M[ana] - X) * .05 - X * .012
    X += F
    d = X[:, None] - X[None]; u = np.sqrt((d * d).sum(2)) + 1e-9; ust = np.clip((R[:, None] + R[None]) * (1.12 + .25 * (ana[:, None] != ana[None])) - u, 0, None); np.fill_diagonal(ust, 0)
    X += np.clip((d / u[..., None] * ust[..., None]).sum(1) * .35, -.05, .05)
P = np.vstack([np.zeros((N, 2)), X, np.zeros((ANA, 2))]); G += N; iki, yakin = ata(Z, C, etk); yakin = yakin / (Z * C[etk]).sum(1).clip(.05)
for h, u in enumerate(uye):
    m = len(u); aci = np.arctan2(*(X[iki[u]] - X[h]).T[::-1]) + rng.normal(0, .9, m)
    sira = np.argsort(-(Z[u] @ C[h]) + rng.normal(0, .05, m)); r = R[h] * np.sqrt((np.arange(m) + 2.5) / (m + 2))
    hal = np.floor(np.sqrt(np.arange(m) / 6)).astype(int)
    for q in range(hal[-1] + 1 if m else 0):
        s_ = np.flatnonzero(hal == q); idx = sira[s_]; idx = idx[np.argsort(aci[idx])]
        t = 2 * np.pi * (np.arange(len(s_)) + rng.normal(0, .3, len(s_))) / len(s_) - np.pi + q * .7
        P[u[idx]] = X[h] + (r[s_] * (1 + rng.normal(0, .1, len(s_))))[:, None] * np.c_[np.cos(t), np.sin(t)]
# iki konu arasında kalanlar gerçekten arada dursun (iplikçikler)
ara = (yakin > np.quantile(yakin, .88)) & (np.linalg.norm(X[iki] - X[etk], axis=1) < .45); o = rng.uniform(.15, .5, N)[:, None] * ara[:, None]
P[:N] = P[:N] * (1 - o) + (X[iki] + (P[:N] - X[etk]) * .6) * o
P[G] = np.stack([np.bincount(ana, X[:, k] * say, ANA) / np.bincount(ana, say, ANA) for k in (0, 1)], 1)
olcek = np.percentile(np.linalg.norm(P[:N], axis=1), 99); P /= olcek; R /= olcek
yaz("yerleşim bitti", np.abs(P).max(0))

# ---------- çıktı ----------
grup = np.array([alan_no(r) for r in kayit], np.uint8)
cog = lambda ids: int(np.bincount(grup[ids], minlength=8).argmax())
bin_yaz("dugum.bin", P.astype("<f4"), kom[:, :8].astype("<u4"), etk.astype("<u2"), np.array([r["yil"] for r in kayit], "<u2"),
        np.array([min(r["at"], 65535) for r in kayit], "<u2"), grup, np.array([r["tez"] + 2 * r["ac"] + 4 * r["geri"] + 8 * int(x) for r, x in zip(kayit, refli)], np.uint8))
at = np.array(atif, "<u4").reshape(-1, 2)
bin_yaz("atif.bin", at)
kel = [i for i, k in enumerate(terim) if k[0] != "§"]; T = Vt[kel] * idf[kel, None]; T = T / np.abs(T).max(1, keepdims=True).clip(1e-9) 
buy = np.abs(Vt[kel] * idf[kel, None]).max(1).astype("<f4")
bin_yaz("anlam.bin", buy, np.round(T * 127).astype(np.int8), np.round(np.clip(Z / .5, -1, 1) * 127).astype(np.int8))
J("ozet.json", dict(n=N, bilgi=dict(sayac, atif=len(atif), kaynakcali=int(refli.sum()), alindi=max(r["alindi"] for r in kayit), hesap=time.strftime("%Y-%m-%d"), eklendi=defter_yaz(), **({} if isabet == 1 else dict(isabet=round(isabet, 3)))), konu=[dict(ad=hub_ad[h], ana=int(ana[h]), say=int(say[h]), r=round(float(R[h]), 4), g=cog(uye[h])) for h in range(KONU)],
    ana=[dict(ad=ana_ad[a][0], en=ana_ad[a][1], iz=ana_iz[a], say=int(say[ana == a].sum()), g=cog(np.concatenate([uye[h] for h in np.flatnonzero(ana == a)]))) for a in range(ANA)],
    konubag=sorted({tuple(sorted((h, int(x)))) for h in range(KONU) for x in hk[h, :2]}), kurum=kur, terim=[terim[i] for i in kel], boyut=BOYUT, dilim=200))
if CIKTI.exists(): shutil.rmtree(CIKTI)
YENI.rename(CIKTI)
yaz("yazıldı", sum(f.stat().st_size for f in CIKTI.rglob("*.*")) // 1000, "KB")
runpy.run_path(str(KOK / "adalar.py"))
print(collections.Counter(r["k"] for r in kayit).most_common(12)); print(hub_ad[:12])
for i in rng.choice(N, 6): print(kayit[i]["b"][:90], "→", [kayit[j]["b"][:60] for j in kom[i, :2]])

if sys.platform == "win32":   # en yüksek bellek; diske taşan da sayılır
    import ctypes, ctypes.wintypes as wt
    class Olcum(ctypes.Structure): _fields_ = [("cb", wt.DWORD), ("f", wt.DWORD)] + [(x, ctypes.c_size_t) for x in "tepe is_ a b c d e g".split()]
    o = Olcum(); o.cb = ctypes.sizeof(o); ctypes.windll.kernel32.GetCurrentProcess.restype = wt.HANDLE
    ctypes.windll.psapi.GetProcessMemoryInfo(wt.HANDLE(ctypes.windll.kernel32.GetCurrentProcess()), ctypes.byref(o), o.cb); yaz("en yüksek bellek", o.g // 2**20, "MB")
