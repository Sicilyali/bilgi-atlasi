**Experimental / Beta.** The connection path between two works now loads far less data. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
**Lighter connection path.** The first path loads about 2.5 MB of link data instead of 20 MB. The search starts from both works at once and loads only the links it reaches; later paths reuse them.

**Paths are as good as before.** In the tests every path found was the cheapest one, checked against a plain search over the whole network. Compared with the previous version, 243 of 250 random pairs gave exactly the same chain; in the others the cost was at most 0.1 % higher, or lower.

**Smaller files.** The page files take 153 MB instead of 168 MB, and the edition without abstracts 118 MB instead of 133 MB. Its largest file is now 2 MB instead of 15 MB.

## Upgrading from 0.10
Replace all files together and run `parca.py` once with the virtual environment: `.venv/Scripts/python -I -X utf8 parca.py`. The map is not computed again. Saved works, folders, notes, the table and followed topics are kept, and old links still work. If you host the edition without abstracts, replace the whole `yayin` folder; it now has about 2,800 files. Coming from 0.9.0 or earlier, read the [0.10.0 notes](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/docs/RELEASE-0.10.0.md) as well.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**: about 9% of the Turkish records with an abstract in OpenAlex. The repository contains no data.

## Known limitations
- The links arrive in about 15 to 25 rounds of small requests. The delay over a real internet connection was not measured. One path in ten needs more than 4 MB.
- In a test network ten times as large, a path needed 14 MB (before: 167 MB). That network was made of copies, so it tests size, not quality.
- A path is a reading suggestion. With similarity links almost any two works can be joined, so a path alone is not evidence of a relation.
- **Tested in 0.10.2:** the connection path, its buttons, a shared link and interrupted loading, in a Chromium-based browser on Windows at desktop size.
- **Not tested:** Safari itself, a real phone, LibreOffice, the Obsidian app, screen readers. Firefox, WebKit and Zotero were last tested with 0.4.0.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/docs/LIMITATIONS.md) · Measurements: [ARCHITECTURE.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/docs/ARCHITECTURE.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** İki çalışma arasındaki bağlantı yolu artık çok daha az veri indiriyor.

## Yenilikler
**Daha hafif bağlantı yolu.** İlk yol 20 MB yerine yaklaşık 2,5 MB bağ verisi indiriyor. Arama iki çalışmadan aynı anda başlıyor ve yalnızca ulaştığı bağları yüklüyor; sonraki yollar bunları yeniden kullanıyor.

**Yollar eskisi kadar iyi.** Denemelerde bulunan her yol, bütün ağı tarayan yalın bir aramayla karşılaştırıldı ve en ucuz yol çıktı. Önceki sürümle karşılaştırılan 250 rastgele çiftin 243'ünde zincir birebir aynı; ötekilerde maliyet en fazla binde bir yüksek ya da daha düşük.

**Daha küçük dosyalar.** Sayfa dosyaları 168 MB yerine 153 MB, özetsiz sürüm 133 MB yerine 118 MB. Özetsiz sürümün en büyük dosyası 15 MB yerine 2 MB.

## 0.10'dan geçiş
Bütün dosyaları birlikte değiştirin ve sanal ortamla `parca.py` dosyasını bir kez çalıştırın: `.venv/Scripts/python -I -X utf8 parca.py`. Harita yeniden hesaplanmaz. Kaydedilenler, klasörler, notlar, tablo ve izlenen konular korunur, eski bağlantılar çalışır. Özetsiz sürümü yayımlıyorsanız `yayin` klasörünün tamamını değiştirin; klasörde artık yaklaşık 2.800 dosya var. 0.9.0 ya da öncesinden geliyorsanız [0.10.0 notlarını](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/docs/RELEASE-0.10.0.md) da okuyun.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**: OpenAlex'teki özetli Türkçe kayıtların yaklaşık %9'u. Depoda veri yoktur.

## Bilinen sınırlılıklar
- Bağlar yaklaşık 15–25 küçük istek turunda iniyor. Gerçek internet bağlantısındaki gecikme ölçülmedi. On yoldan biri 4 MB'tan fazla indiriyor.
- On kat büyük bir deneme ağında bir yol 14 MB indirdi (önceden 167 MB). Bu ağ kopyalardan oluşuyordu; boyutu sınar, kaliteyi değil.
- Yol bir okuma önerisidir. Benzerlik bağlarıyla hemen her iki çalışma birbirine bağlanabilir; yol tek başına bir ilişki kanıtı değildir.
- **0.10.2'de denenen:** Windows'ta Chromium tabanlı tarayıcıda, masaüstü boyutunda bağlantı yolu, düğmeleri, paylaşılan bağlantı ve yarıda kesilen yükleme.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, LibreOffice, Obsidian uygulaması, ekran okuyucular. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.2/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
