**Experimental / Beta.** The page starts with half the data. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
**Smaller start.** The page needs 1.2 MB before it is ready instead of 2.4 MB (0.6 MB instead of 1.2 MB compressed). Most of the old data was point coordinates, stored far more precisely than a screen can show.

**The same map.** Topic, year, citations, field and type of all 115,583 records were compared with the computed data and are identical. Points move by less than half a pixel, even at the deepest zoom.

With a simulated slow connection (4 Mbit/s, 150 ms delay per request; one run each in a Chromium browser) the page was ready in 2.6 s instead of 4.2 s.

## Upgrading from 0.10.x
Replace all files together and run `parca.py` once with the virtual environment: `.venv/Scripts/python -I -X utf8 parca.py`. It takes about half a minute; the map is not computed again. Saved works, folders, notes, the table and followed topics are kept, and old links still work. If you host the edition without abstracts, replace the whole `yayin` folder. Coming from 0.9.0 or earlier, read the [0.10.0 notes](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/docs/RELEASE-0.10.0.md) as well.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**: about 9% of the Turkish records with an abstract in OpenAlex. The repository contains no data.

## Known limitations
- The slow connection was simulated; a real one was not measured. One path in ten needs more than 4 MB of links.
- A path is a reading suggestion. With similarity links almost any two works can be joined, so a path alone is not evidence of a relation.
- **Tested in 0.10.4:** loading, the map, a search and a card, in a Chromium-based browser on Windows; the map also at phone size.
- **Not tested:** Safari itself, a real phone, LibreOffice, the Obsidian app, screen readers. Firefox, WebKit and Zotero were last tested with 0.4.0.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/docs/LIMITATIONS.md) · Measurements: [ARCHITECTURE.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/docs/ARCHITECTURE.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Sayfa artık yarı veriyle açılıyor.

## Yenilikler
**Daha küçük açılış.** Sayfanın hazır olması için 2,4 MB yerine 1,2 MB iniyor (sıkıştırılmış 1,2 MB yerine 0,6 MB). Eski verinin çoğu, noktaların ekranın gösterebileceğinden çok daha hassas yazılmış yerleriydi.

**Aynı harita.** 115.583 kaydın konusu, yılı, atıf sayısı, alanı ve türü hesabın çıktısıyla karşılaştırıldı, hepsi aynı. Noktalar en derin yakınlaşmada bile yarım pikselden az kayıyor.

Taklit edilmiş yavaş bağlantıda (4 Mbit/s, istek başına 150 ms gecikme; Chromium tabanlı tarayıcıda birer deneme) sayfa 4,2 saniye yerine 2,6 saniyede hazır oldu.

## 0.10.x'ten geçiş
Bütün dosyaları birlikte değiştirin ve sanal ortamla `parca.py` dosyasını bir kez çalıştırın: `.venv/Scripts/python -I -X utf8 parca.py`. Yaklaşık yarım dakika sürer; harita yeniden hesaplanmaz. Kaydedilenler, klasörler, notlar, tablo ve izlenen konular korunur, eski bağlantılar çalışır. Özetsiz sürümü yayımlıyorsanız `yayin` klasörünün tamamını değiştirin. 0.9.0 ya da öncesinden geliyorsanız [0.10.0 notlarını](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/docs/RELEASE-0.10.0.md) da okuyun.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**: OpenAlex'teki özetli Türkçe kayıtların yaklaşık %9'u. Depoda veri yoktur.

## Bilinen sınırlılıklar
- Yavaş bağlantı taklit edildi; gerçek bir bağlantıda ölçüm yapılmadı. On yoldan biri 4 MB'tan fazla bağ verisi indiriyor.
- Yol bir okuma önerisidir. Benzerlik bağlarıyla hemen her iki çalışma birbirine bağlanabilir; yol tek başına bir ilişki kanıtı değildir.
- **0.10.4'te denenen:** Windows'ta Chromium tabanlı tarayıcıda yükleme, harita, arama ve kayıt kartı; harita telefon boyutunda da.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, LibreOffice, Obsidian uygulaması, ekran okuyucular. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.4/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
