**Experimental / Beta.** The map can now be computed from about a million records on a laptop. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
The page, the data and the map are unchanged. This version is for people who compute the map themselves.

**Larger collections.** Until now every record was compared with every other, so ten times the records meant about a hundred times the work. Above 200,000 records, `2-hesapla.py` now compares each record only with those close to it in meaning. On a laptop with 16 GB of memory, 1,109,000 synthetic records took 63 minutes.

**How close is it?** On the real data the approximate search finds 98.5 % of the neighbours the exact search finds. Citing and cited works share a topic as often as before (21.4 % against 21.0 %). Every run above the limit measures its own accuracy on 1,000 records.

**Less memory.** About 3.5 GB instead of more than 5 GB for the current data.

**Safer.** If the computation is interrupted, the old map stays until the new one is complete.

## Upgrading from 0.10.0
Nothing needs to be recomputed, and a hosted `yayin` folder does not need to be replaced. Coming from 0.9.0 or earlier, follow the [0.10.0 notes](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/docs/RELEASE-0.10.0.md).

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**: about 9% of the Turkish records with an abstract in OpenAlex. The repository contains no data.

## Known limitations
- The large run used invented records mixed from real ones. It tests speed and memory, not quality; a million real records may behave differently.
- Above 200,000 records the map is a different one: topics change and the 28 regions must be named again.
- A million records need about 9 GB of memory. The accuracy check briefly asked for 23 GB in that run; it was rewritten and measured alone at the same size (1.4 GB), but the whole run was not repeated.
- There are always 800 topics, however many records there are.
- The first connection path would still need 167 MB at a million records.
- **Not tested:** Safari itself, a real phone, LibreOffice, the Obsidian app, screen readers. Firefox, WebKit and Zotero were last tested with 0.4.0.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/docs/LIMITATIONS.md) · Measurements: [ARCHITECTURE.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/docs/ARCHITECTURE.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/README.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Harita artık bir dizüstü bilgisayarda yaklaşık bir milyon kayıttan hesaplanabiliyor.

## Yenilikler
Sayfa, veri ve harita aynı. Bu sürüm, haritayı kendisi hesaplayanlar için.

**Daha büyük koleksiyonlar.** Bugüne kadar her kayıt bütün kayıtlarla karşılaştırılıyordu; on kat kayıt yaklaşık yüz kat iş demekti. `2-hesapla.py` artık 200 binin üstünde her kaydı yalnızca anlamca yakın olanlarla karşılaştırıyor. 16 GB bellekli bir dizüstü bilgisayarda 1.109.000 yapay kayıt 63 dakikada hesaplandı.

**Ne kadar yakın?** Gerçek veride yaklaşık arama, kesin aramanın bulduğu komşuların %98,5'ini buluyor. Atıf veren ve alan çalışmalar eskisi kadar sık aynı konuya düşüyor (%21,0'a karşı %21,4). 200 binin üstündeki her hesap, kendi isabetini 1.000 kayıtta ölçüyor.

**Daha az bellek.** Bugünkü veride 5 GB'ın üstünden yaklaşık 3,5 GB'a indi.

**Daha güvenli.** Hesap yarıda kesilirse yenisi tamamlanana kadar eski harita yerinde kalıyor.

## 0.10.0'dan geçiş
Yeniden hesap gerekmez; sitenize koyduğunuz `yayin` klasörünü değiştirmeniz de gerekmez. 0.9.0 ya da öncesinden geliyorsanız [0.10.0 notlarını](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/docs/RELEASE-0.10.0.md) izleyin.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**: OpenAlex'teki özetli Türkçe kayıtların yaklaşık %9'u. Depoda veri yoktur.

## Bilinen sınırlılıklar
- Büyük deneme, gerçek kayıtlardan karıştırılmış yapay kayıtlarla yapıldı. Hızı ve belleği sınar, kaliteyi değil; bir milyon gerçek kayıtta sonuç farklı olabilir.
- 200 binin üstünde ortaya çıkan harita farklı bir haritadır: konular değişir, 28 bölgeye yeniden ad vermek gerekir.
- Bir milyon kayıt yaklaşık 9 GB bellek ister. O denemede isabet kontrolü kısa süre 23 GB istedi; kontrol yeniden yazıldı ve aynı boyutta tek başına ölçüldü (1,4 GB), ama denemenin tamamı yinelenmedi.
- Kayıt sayısı ne olursa olsun konu sayısı 800'dür.
- Bir milyon kayıtta ilk bağlantı yolu hâlâ 167 MB indirirdi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, LibreOffice, Obsidian uygulaması, ekran okuyucular. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.10.1/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
