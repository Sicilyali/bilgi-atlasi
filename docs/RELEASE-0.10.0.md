**Experimental / Beta.** The page starts with a ninth of the data and is ready for a much larger collection. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
There are no new features in this version. It changes how the page loads its data.

**Smaller start.** The page loads 2.4 MB at the start instead of 22 MB. Titles, the search index, authors and links arrive in pieces when they are needed.

**Tested with a million records.** With ten copies of every record (1,155,830) the page opened in 0.7 s and searches took 0.15 to 0.4 s on the author's laptop, with the files on the same computer. This was a load test with copied data, not a larger collection.

**Steadier map.** The number of points and lines drawn at once is capped, so moving the map stays smooth with more records.

## Upgrading from 0.9.0
Replace all files together and run `parca.py` once with the virtual environment: `.venv/Scripts/python -I -X utf8 parca.py`. It takes under a minute, moves the old `web/veri` to `veri/tam` and writes the new page files. The map is not computed again. Saved works, statuses, folders, notes, the table and followed topics are kept, and old links still work. If you host the edition without abstracts, replace the whole `yayin` folder; it now has about 2,500 files.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**: about 9% of the Turkish records with an abstract in OpenAlex. The repository contains no data.

## Known limitations
- The computation of the map has not been run above 120,000 records, and the first connection path would need 167 MB at a million records. Neither is ready for that size.
- On a slow connection a list can show "…" for a moment before its titles arrive. Loading over a real slow connection was not measured.
- The first connection path now loads about 20 MB (15 MB before). The files take more disk space: 168 MB instead of 126 MB.
- Search ranks almost as before: scores are identical for 240 of 262 test queries. On the tuning queries, relevant results in the first ten went from 0.888 to 0.879. These labels were prepared with an AI tool; no person has judged how relevant the results are.
- An exact phrase in quotes with more than 150 candidate titles also finds other endings of the same words.
- An empty search does not mean that there is no research on the topic.
- **Tested in 0.10.0:** search, cards, authors, connection path, library, table, exports, old links and interrupted loading in a Chromium-based browser on Windows; search and cards also at phone size. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, LibreOffice, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.0/docs/LIMITATIONS.md) · Measurements: [ARCHITECTURE.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.0/docs/ARCHITECTURE.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.0/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.0/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.0/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.0/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Sayfa eskisinin dokuzda biri kadar veriyle açılıyor ve çok daha büyük bir koleksiyona hazır.

## Yenilikler
Bu sürümde yeni özellik yok; sayfanın veriyi yükleme biçimi değişti.

**Daha hafif açılış.** Açılışta 22 MB yerine 2,4 MB iniyor. Başlıklar, arama dizini, yazarlar ve bağlar gerektikçe parça parça geliyor.

**Bir milyon kayıtla denendi.** Her kaydın on kopyasıyla (1.155.830) sayfa geliştiricinin dizüstü bilgisayarında 0,7 saniyede açıldı, aramalar 0,15–0,4 saniye sürdü; dosyalar aynı bilgisayardaydı. Bu, kopyalanmış veriyle yapılan bir yük denemesidir; koleksiyon büyümedi.

**Daha akıcı harita.** Bir anda çizilen nokta ve çizgi sayısı sınırlı; kayıt sayısı artsa da harita akıcı kalıyor.

## 0.9.0'dan geçiş
Bütün dosyaları birlikte değiştirin ve sanal ortamla `parca.py` dosyasını bir kez çalıştırın: `.venv/Scripts/python -I -X utf8 parca.py`. Bir dakikadan kısa sürer; eski `web/veri` klasörünü `veri/tam` yerine taşır ve sayfanın yeni dosyalarını yazar. Harita yeniden hesaplanmaz. Kaydedilenler, durumlar, klasörler, notlar, tablo ve izlenen konular korunur, eski bağlantılar çalışır. Özetsiz sürümü yayımlıyorsanız `yayin` klasörünün tamamını değiştirin; klasörde artık yaklaşık 2.500 dosya var.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**: OpenAlex'teki özetli Türkçe kayıtların yaklaşık %9'u. Depoda veri yoktur.

## Bilinen sınırlılıklar
- Harita hesabı 120 binin üstünde kayıtla çalıştırılmadı; bir milyon kayıtta ilk bağlantı yolu 167 MB indirirdi. İkisi de bu ölçeğe hazır değil.
- Yavaş bağlantıda listede başlıklar gelene kadar kısa süre "…" görünebilir. Gerçek bir yavaş bağlantıda ölçüm yapılmadı.
- İlk bağlantı yolu artık yaklaşık 20 MB indiriyor (önceden 15 MB). Dosyalar diskte 126 MB yerine 168 MB yer tutuyor.
- Arama sıralaması neredeyse aynı: 262 deneme sorgusunun 240'ında puanlar birebir tutuyor. Ayar sorgularında ilk 10 sonuçtaki ilgili çalışma oranı 0,888'den 0,879'a indi. Bu etiketler bir yapay zekâ aracıyla hazırlandı; sonuçların ilgililiğini bir insan değerlendirmedi.
- Tırnak içindeki ifadeye 150'den çok başlık uyuyorsa aynı sözcüklerin başka ekli biçimleri de bulunur.
- Sonuç çıkmaması, konuda çalışma olmadığı anlamına gelmez.
- **0.10.0'da denenen:** Windows'ta Chromium tabanlı tarayıcıda arama, kart, yazar, bağlantı yolu, kütüphane, tablo, dışa aktarma, eski bağlantılar ve yarıda kesilen yükleme; arama ve kart telefon boyutunda da denendi. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, LibreOffice, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.0/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
