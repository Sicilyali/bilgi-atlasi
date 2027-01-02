**Experimental / Beta.** Searches are faster on a slow connection. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
**Faster searches.** A search needs about 40 KB of word lists, but they were stored in large files and the page downloaded about 1,280 KB to get them. The files are smaller now, and the same number of requests brings about 175 KB.

**The same results.** All scores of 69 test queries are identical to the previous version.

With a simulated slow connection (4 Mbit/s, 150 ms delay per request; one run each in a Chromium browser):

| | 0.10.4 | 0.10.5 |
|---|---:|---:|
| First search | 4.9 s, 1.9 MB | 2.4 s, 0.5 MB |
| Next three searches | 3.0 to 3.4 s | 1.7 to 2.0 s |

## Upgrading from 0.10.x
Replace all files together and run `parca.py` once with the virtual environment: `.venv/Scripts/python -I -X utf8 parca.py`. It takes about half a minute; the map is not computed again. Saved works, folders, notes, the table and followed topics are kept, and old links still work. If you host the edition without abstracts, replace the whole `yayin` folder; it now has about 3,400 files instead of 2,800, so check the file limit of your host. Coming from 0.9.0 or earlier, read the [0.10.0 notes](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/docs/RELEASE-0.10.0.md) as well.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**: about 9% of the Turkish records with an abstract in OpenAlex. The repository contains no data.

## Known limitations
- The slow connection was simulated; a real one was not measured. One path in ten needs more than 4 MB of links.
- A path is a reading suggestion. With similarity links almost any two works can be joined, so a path alone is not evidence of a relation.
- **Tested in 0.10.5:** searches, a card and a shared path link, in a Chromium-based browser on Windows at desktop size.
- **Not tested:** Safari itself, a real phone, LibreOffice, the Obsidian app, screen readers. Firefox, WebKit and Zotero were last tested with 0.4.0.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/docs/LIMITATIONS.md) · Measurements: [ARCHITECTURE.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/docs/ARCHITECTURE.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Yavaş bağlantıda aramalar daha hızlı.

## Yenilikler
**Daha hızlı arama.** Bir aramaya yaklaşık 40 KB sözcük listesi gerekiyor; listeler büyük dosyalarda durduğu için sayfa yaklaşık 1.280 KB indiriyordu. Dosyalar artık daha küçük, aynı sayıda istekle yaklaşık 175 KB iniyor.

**Aynı sonuçlar.** 69 deneme sorgusunun bütün puanları önceki sürümle birebir aynı.

Taklit edilmiş yavaş bağlantıda (4 Mbit/s, istek başına 150 ms gecikme; Chromium tabanlı tarayıcıda birer deneme):

| | 0.10.4 | 0.10.5 |
|---|---:|---:|
| İlk arama | 4,9 sn, 1,9 MB | 2,4 sn, 0,5 MB |
| Sonraki üç arama | 3,0–3,4 sn | 1,7–2,0 sn |

## 0.10.x'ten geçiş
Bütün dosyaları birlikte değiştirin ve sanal ortamla `parca.py` dosyasını bir kez çalıştırın: `.venv/Scripts/python -I -X utf8 parca.py`. Yaklaşık yarım dakika sürer; harita yeniden hesaplanmaz. Kaydedilenler, klasörler, notlar, tablo ve izlenen konular korunur, eski bağlantılar çalışır. Özetsiz sürümü yayımlıyorsanız `yayin` klasörünün tamamını değiştirin; klasörde 2.800 yerine artık yaklaşık 3.400 dosya var, barındırma hizmetinizin dosya sınırına bakın. 0.9.0 ya da öncesinden geliyorsanız [0.10.0 notlarını](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/docs/RELEASE-0.10.0.md) da okuyun.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**: OpenAlex'teki özetli Türkçe kayıtların yaklaşık %9'u. Depoda veri yoktur.

## Bilinen sınırlılıklar
- Yavaş bağlantı taklit edildi; gerçek bir bağlantıda ölçüm yapılmadı. On yoldan biri 4 MB'tan fazla bağ verisi indiriyor.
- Yol bir okuma önerisidir. Benzerlik bağlarıyla hemen her iki çalışma birbirine bağlanabilir; yol tek başına bir ilişki kanıtı değildir.
- **0.10.5'te denenen:** Windows'ta Chromium tabanlı tarayıcıda, masaüstü boyutunda arama, kayıt kartı ve paylaşılan yol bağlantısı.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, LibreOffice, Obsidian uygulaması, ekran okuyucular. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.5/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
