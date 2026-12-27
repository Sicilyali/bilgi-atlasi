**Experimental / Beta.** No new features: corrected search, repaired titles and a working Back button. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is fixed
**Search**

| Query | 0.8.0 | 0.8.1 |
|---|---|---|
| göç, toprak | began with unrelated works by people with that surname | the topic comes first |
| e-devlet, Z kuşağı, D vitamini, tip 2 | the single letter or digit was ignored | it is searched together with the word |
| Kur'an | also found works on exchange rates (*kur*) | Kur'an, Kuran and Kur’ân find the same works |
| Atatürk'ün … | the ending was searched as a word | the ending is dropped |
| Mehmet Kaplan | joint works of a Mehmet and a Kaplan scored the same | given name and surname must belong to one person to come first |

Words that say nothing about the topic ("hakkında", "istiyorum") no longer weaken a question.

**Back button:** Back and Forward move between searches, open cards and sections. Before, Back left the page.

**Titles:** 192 titles repaired where letters had turned into other signs ("Analđzđ" → "Analizi"). 49 titles still have a question mark inside a word, because the right letter is not certain.

## Measurements
General search quality is about the same: on the tuning queries, relevant results in the first ten went from 89.4% to 88.8% (34 queries, provisional labels prepared with an AI tool, not independent validation), and cited works found in the first ten from 11.8% to 12.3% (250 articles, no labels). The gains are in the kinds of query listed above. They were checked by hand and with unit tests, not measured on new queries.

## Upgrading from 0.8.0
Replace all files together and run `2-hesapla.py metin` (about six minutes on the computer used here); the search index has changed. The layout, topics and similarity do not change. Saved works, statuses, folders and notes are kept, and old links still work. If you host the edition without abstracts, replace the whole `yayin` folder.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**, and the repository contains no data.

## Known limitations
- An empty search does not mean that there is no research on the topic.
- Search looks at the first five letters of a word, so "deniz" (sea) also finds works on the city of Denizli.
- Single letters are not searched in abstracts. Exact phrases are matched in titles only, without endings after an apostrophe.
- No person has judged how relevant the results are.
- **Tested in 0.8.1:** search and the Back button in a Chromium-based browser on Windows, desktop and phone size. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.1/docs/LIMITATIONS.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.1/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.1/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.1/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.1/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Yeni özellik yok: arama düzeltildi, bozuk başlıklar onarıldı, Geri tuşu çalışıyor.

## Düzeltilenler
**Arama**

| Sorgu | 0.8.0 | 0.8.1 |
|---|---|---|
| göç, toprak | soyadı bu olanların ilgisiz çalışmaları öne çıkıyordu | önce konu gelir |
| e-devlet, Z kuşağı, D vitamini, tip 2 | tek harf ya da rakam yok sayılıyordu | yanındaki sözcükle birlikte aranır |
| Kur'an | döviz *kuru* çalışmaları da geliyordu | Kur'an, Kuran ve Kur’ân aynı sonucu verir |
| Atatürk'ün … | ek ayrı bir sözcük gibi aranıyordu | ek atılır |
| Mehmet Kaplan | bir Mehmet ile bir Kaplan'ın ortak çalışması da aynı puanı alıyordu | öne geçmesi için ad ve soyadı aynı kişide olmalı |

Konu belirtmeyen sözcükler ("hakkında", "istiyorum") artık soruyu zayıflatmaz.

**Geri tuşu:** Geri ve İleri; aramalar, açılan kartlar ve bölümler arasında gezer. Önceden Geri tuşu sayfadan çıkarıyordu.

**Başlıklar:** Harfleri başka işaretlere dönüşmüş 192 başlık onarıldı ("Analđzđ" → "Analizi"). 49 başlıkta doğru harf kesin olmadığı için sözcük içindeki soru işareti kaldı.

## Ölçüm
Genel arama niteliği yaklaşık aynı: ayar sorgularında ilk 10 sonuçtaki ilgili oranı %89,4'ten %88,8'e indi (34 sorgu; yapay zekâ aracıyla hazırlanan ön etiketler, bağımsız doğrulama değildir), atıf yapılan çalışmaların ilk 10'da bulunması %11,8'den %12,3'e çıktı (250 makale, etiketsiz). Kazanç yukarıdaki türden sorgulardadır; bunlar elle ve birim testleriyle denendi, yeni sorgularla ölçülmedi.

## 0.8.0'dan geçiş
Bütün dosyaları birlikte değiştirin ve `2-hesapla.py metin` komutunu çalıştırın (buradaki bilgisayarda yaklaşık altı dakika); arama dizini değişti. Yerleşim, konular ve benzerlik değişmez. Kaydedilenler, durumlar, klasörler ve notlar korunur, eski bağlantılar çalışır. Özetsiz sürümü yayımlıyorsanız `yayin` klasörünün tamamını değiştirin.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**; depoda veri yoktur.

## Bilinen sınırlılıklar
- Sonuç çıkmaması, konuda çalışma olmadığı anlamına gelmez.
- Arama sözcüğün ilk beş harfine bakar; "deniz" araması Denizli çalışmalarını da getirir.
- Tek harfler özetlerde aranmaz. Tam ifade yalnızca başlıklarda, kesme işaretinden sonraki ekler olmadan aranır.
- Sonuçların ilgililiğini bir insan değerlendirmedi.
- **0.8.1'de denenen:** Windows'ta Chromium tabanlı tarayıcıda arama ve Geri tuşu, masaüstü ve telefon boyutu. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.1/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
