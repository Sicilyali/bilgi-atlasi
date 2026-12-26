**Experimental / Beta.** Author and topic in one search, DOI lookup, and a correction to our own numbers. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

![Bilgi Atlası](https://raw.githubusercontent.com/Sicilyali/bilgi-atlasi/v0.5.1/docs/img/harita-en.webp)

## What is new
- **Author and topic together:** a search such as an author name plus a title word now finds the work.
- **DOI and OpenAlex ID:** type the number or paste the link to go straight to the record. Only 32,744 of the 115,583 records have a DOI.
- **Old links:** record links copied from 0.4.0 work again while the map uses the data of 26 December 2026. After a data update they show a notice.
- **Test:** the page and the test now share the same ranking code. The test used to ignore ties; fixing this did not change the results.

| Known-record test, 260 queries each | In first 10 |
|---|---|
| three title words | 96% |
| two title words, connectives and one abstract word | 69% |
| author name and one title word | 97% (0.5.0: 11%) |
| author surname and two title words | 94% (0.5.0: 64%) |

The 0.5.0 values come from 250 queries. Results move by a few points between query sets.

## Correction to 0.5.0
The 0.5.0 notes gave 95% and 73% for the first two rows. Those queries were partly used for tuning. The public test gives 94% and 67% for the same code. The first two rows are not better in 0.5.1; the difference comes from other queries.

## Upgrading from 0.5.0
Run `2-hesapla.py metin` (about two minutes). DOI lookup needs the new file `doi.bin`.

## Data coverage and methodology
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**, and the repository contains no data. Similarity is computed from words (TF-IDF and LSA) and shown separately from real citations. [METHODS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/docs/METHODS.md)

## Known limitations
- The test shows whether a known work can be found again. No person has judged how relevant the results are.
- A surname that is also a topic word (Kaya, Toprak) can bring unrelated works into a topic search.
- Only the first three authors of a work are searched.
- Rare names can still have a wrong ı/i. Check names before citing.
- A missing work or citation link does not mean that it does not exist.
- **Tested in 0.5.1:** search, DOI lookup and links, in a Chromium-based browser on Windows. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/docs/LIMITATIONS.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Yazar ve konuyu birlikte arama, DOI ile arama ve kendi ölçümümüzde bir düzeltme.

## Yenilikler
- **Yazar ve konu birlikte:** Yazar adıyla bir başlık sözcüğü birlikte yazıldığında kayıt artık bulunuyor. İlk 10'da çıkma oranı %11'den %97'ye, soyadı ve iki başlık sözcüğünde %64'ten %94'e çıktı.
- **DOI ve OpenAlex numarası:** Numarayı yazmak ya da bağlantıyı yapıştırmak doğrudan kaydı getirir. 115.583 kaydın yalnızca 32.744'ünde DOI var.
- **Eski bağlantılar:** 0.4.0'dan kopyalanan kayıt bağlantıları, harita 26 Aralık 2026 verisini kullandığı sürece yeniden çalışır. Veri güncellenince bir açıklama gösterilir.
- **Test:** Sayfa ve test artık aynı sıralama kodunu kullanıyor. Test eşit puanları saymıyordu; düzeltmek sonuçları değiştirmedi.

## 0.5.0 için düzeltme
0.5.0 notlarında üç başlık sözcüğü için %95, karma sorgu için %73 yazıyordu. O sorguların bir kısmı ayar yaparken de kullanılmıştı. Açık test aynı kod için %94 ve %67 veriyor. 0.5.1'de 260'ar sorguyla ölçülen %96 ve %69 bir iyileşme değildir; fark sorguların değişmesinden gelir.

## 0.5.0'dan geçiş
`2-hesapla.py metin` çalıştırılmalı (yaklaşık iki dakika). DOI araması yeni `doi.bin` dosyasını kullanır.

## Veri ve yöntem
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**; depoda veri yoktur. Benzerlik sözcüklerden hesaplanır (TF-IDF ve LSA) ve gerçek atıflardan ayrı gösterilir.

## Bilinen sınırlılıklar
- Test, bilinen bir kaydın yeniden bulunup bulunmadığını gösterir; sonuçların ilgililiğini bir insan değerlendirmedi.
- Konu sözcüğü de olan soyadları (Kaya, Toprak) konu aramasına ilgisiz kayıt karıştırabilir.
- Aramada bir çalışmanın yalnızca ilk üç yazarına bakılır.
- Seyrek adlarda ı/i yanlışı kalabilir. Kaynak göstermeden önce adları denetleyin.
- Bir çalışmanın ya da atıf bağının görünmemesi, olmadığı anlamına gelmez.
- **0.5.1'de denenen:** Windows'ta Chromium tabanlı tarayıcıda arama, DOI ve bağlantılar. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
