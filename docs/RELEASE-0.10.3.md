**Experimental / Beta.** Shorter waits on a slow connection. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
**Faster connection path.** The search asks for more useful links at once: 6 rounds of requests instead of 23 in the median. On 120 random pairs the paths were the same and the amount of data did not grow. The path appears first; its shared words follow.

**Faster first search.** The search dictionaries (0.6 MB) load quietly while you type your topic, unless the browser asks to save data.

**No lost search.** A search sent while the page is still loading now waits and starts when the data is there.

**Calmer loading.** Lists load titles only for the rows near the screen. The page shows the right section and the progress while loading, and on phones the message no longer covers the buttons.

With a simulated slow connection (4 Mbit/s, 150 ms delay per request; single runs in a Chromium browser):

| | 0.10.2 | 0.10.3 |
|---|---:|---:|
| Page ready | 3.5 s | 3.4 s |
| First search, a few seconds after the page is ready | 6.2 s | 4.8 s |
| Opening a link to one long path, until the path shows | over 20 s | 12.4 s |

## Upgrading from 0.10.2
Replace all page files together; nothing has to be run. Saved works, folders, notes, the table and followed topics are kept, and old links still work. If you host the edition without abstracts, replace the whole `yayin` folder. Coming from 0.10.0 or 0.10.1, also run `parca.py` once: [0.10.2 notes](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/docs/RELEASE-0.10.2.md). Coming from 0.9.0 or earlier, read the [0.10.0 notes](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/docs/RELEASE-0.10.0.md) as well.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**: about 9% of the Turkish records with an abstract in OpenAlex. The repository contains no data.

## Known limitations
- The slow connection was simulated; a real one was not measured. The points of the map (1 MB) must still arrive before the page is ready. One path in ten needs more than 4 MB of links.
- A path is a reading suggestion. With similarity links almost any two works can be joined, so a path alone is not evidence of a relation.
- **Tested in 0.10.3:** loading, a search sent early, lists and a shared path link, in a Chromium-based browser on Windows; the research screen also at phone size.
- **Not tested:** Safari itself, a real phone, LibreOffice, the Obsidian app, screen readers. Firefox, WebKit and Zotero were last tested with 0.4.0.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/docs/LIMITATIONS.md) · Measurements: [ARCHITECTURE.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/docs/ARCHITECTURE.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Yavaş bağlantıda daha az bekleme.

## Yenilikler
**Daha hızlı bağlantı yolu.** Arama, işe yarayacak bağları tek seferde daha çok istiyor: ortanca 23 yerine 6 istek turu. Denenen 120 rastgele çiftte yollar aynı kaldı, inen veri artmadı. Yol önce görünüyor, ortak sözcükler ardından geliyor.

**Daha hızlı ilk arama.** Arama sözlükleri (0,6 MB) siz konunuzu yazarken arkada iniyor. Tarayıcıda veri tasarrufu açıksa önden inmiyor.

**Kaybolmayan arama.** Sayfa yüklenirken gönderilen arama artık bekliyor ve veri gelince başlıyor.

**Daha düzgün yükleme.** Listelerde yalnızca ekrana yakın satırların başlıkları iniyor. Veri inerken doğru bölüm ve ilerleme görünüyor; telefonda yükleme yazısı düğmeleri örtmüyor.

Taklit edilmiş yavaş bağlantıda (4 Mbit/s, istek başına 150 ms gecikme; Chromium tabanlı tarayıcıda tek deneme):

| | 0.10.2 | 0.10.3 |
|---|---:|---:|
| Sayfanın hazır olması | 3,5 sn | 3,4 sn |
| Sayfa açıldıktan birkaç saniye sonra ilk arama | 6,2 sn | 4,8 sn |
| Uzun bir yolun bağlantıdan açılması, yol görünene kadar | 20 sn'den fazla | 12,4 sn |

## 0.10.2'den geçiş
Bütün sayfa dosyalarını birlikte değiştirin; bir şey çalıştırmak gerekmez. Kaydedilenler, klasörler, notlar, tablo ve izlenen konular korunur, eski bağlantılar çalışır. Özetsiz sürümü yayımlıyorsanız `yayin` klasörünün tamamını değiştirin. 0.10.0 ya da 0.10.1'den geliyorsanız `parca.py` dosyasını da bir kez çalıştırın: [0.10.2 notları](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/docs/RELEASE-0.10.2.md). 0.9.0 ya da öncesinden geliyorsanız [0.10.0 notlarını](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/docs/RELEASE-0.10.0.md) da okuyun.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**: OpenAlex'teki özetli Türkçe kayıtların yaklaşık %9'u. Depoda veri yoktur.

## Bilinen sınırlılıklar
- Yavaş bağlantı taklit edildi; gerçek bir bağlantıda ölçüm yapılmadı. Haritadaki noktaların verisi (1 MB) sayfa hazır olmadan inmek zorunda. On yoldan biri 4 MB'tan fazla bağ verisi indiriyor.
- Yol bir okuma önerisidir. Benzerlik bağlarıyla hemen her iki çalışma birbirine bağlanabilir; yol tek başına bir ilişki kanıtı değildir.
- **0.10.3'te denenen:** Windows'ta Chromium tabanlı tarayıcıda yükleme, erken gönderilen arama, listeler ve paylaşılan yol bağlantısı; araştırma ekranı telefon boyutunda da.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, LibreOffice, Obsidian uygulaması, ekran okuyucular. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.3/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
