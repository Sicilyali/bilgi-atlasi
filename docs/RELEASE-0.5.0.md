**Experimental / Beta.** Better search, better spelling, and a saved list you can move. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

![Bilgi Atlası](https://raw.githubusercontent.com/Sicilyali/bilgi-atlasi/v0.5.0/docs/img/harita-en.webp)

## What is new
- **Search:** common words such as "ve" are ignored and rare title words count more.

| Known-record test, 250 queries each | In first 10, 0.5.0 |
|---|---|
| three title words | 94% |
| two title words, connectives and one abstract word | 67% |

> **Correction, 26 December 2026.** These notes first gave 95% and 73%, compared with 86% and 27% for 0.4.0. Those queries were partly used for tuning. The values above come from the public test, `test/arama.mjs`. The 0.4.0 values were not measured again, so the size of the improvement is uncertain. [Details](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/docs/METHODS.md)

- **Spelling:** wrong ı/i from all-caps sources is corrected in most cases. 1,524 titles and 263 author names changed.
- **Institutions:** foreign universities keep their own name; double spellings of Turkish ones are merged.
- **Saved list:** can be written to a file and loaded in another browser. It now uses OpenAlex IDs, so it survives data updates. Old lists are converted.
- **Keyboard:** focus moves to an opened record and back to the list.
- **Text refresh:** `2-hesapla.py metin` rewrites only the texts, in about two minutes.

## Upgrading from 0.4.0
Run `2-hesapla.py` again: the page needs a new data file. **Links to a single record copied from 0.4.0 no longer open that record.**

## Data coverage and methodology
The same data as 0.4.0: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. Positions, topics and links are unchanged. This is a **sample, not a complete index**, and the repository contains no data.

Similarity is computed from words (TF-IDF and LSA) and always shown separately from real citations. How it works, and how the search and spelling were measured: [METHODS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.0/docs/METHODS.md)

## Known limitations
- The search test shows whether a known work can be found again. No person has judged how relevant the results are.
- A query made only of words from an abstract usually does not find that exact record (2% in the test).
- Rare names can still have a wrong ı/i, also in exports, and a few names that were right in 0.4.0 are now wrong. Check names before citing.
- A missing work or citation link does not mean that it does not exist.
- **Tested in 0.5.0:** a Chromium-based browser on Windows, desktop and phone size. Firefox, WebKit and Zotero were tested with 0.4.0 and not repeated.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.0/docs/LIMITATIONS.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.0/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.0/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.0/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Daha iyi arama, daha doğru yazım, taşınabilen kayıt listesi.

## Yenilikler
- **Arama:** "ve" gibi yaygın sözcükler sayılmıyor, başlıkta seyrek geçen sözcükler daha ağır basıyor. 250'şer sorguda aranan kayıt, üç başlık sözcüğüyle %94, iki başlık ve bir özet sözcüğüyle %67 oranında ilk 10'da çıktı. **Düzeltme (26 Aralık 2026):** Bu notlarda önce %95 ve %73 yazıyordu, 0.4.0 için de %86 ve %27 verilmişti. O sorguların bir kısmı ayar yaparken de kullanılmıştı; yeni değerler herkese açık testten (`test/arama.mjs`) geliyor. 0.4.0 yeniden ölçülmedi, bu yüzden iyileşmenin büyüklüğü kesin değil. [Ayrıntılar](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.1/docs/METHODS.md)
- **Yazım:** Büyük harfli kaynaklardan gelen ı/i yanlışlarının çoğu düzeldi; 1.524 başlık ve 263 yazar adı değişti.
- **Kurumlar:** Yabancı üniversiteler kendi adıyla görünür, Türkiye'dekilerin çift yazımları birleşti.
- **Kaydedilenler:** Liste dosyaya alınıp başka tarayıcıda yüklenebilir. Artık OpenAlex kimliğiyle tutulur, veri güncellense de kaybolmaz. Eski listeler çevrilir.
- **Klavye:** Odak açılan kayda geçer, kapanınca listeye döner.
- **Metin yenileme:** `2-hesapla.py metin` yalnızca metinleri yaklaşık iki dakikada yeniden yazar.

## 0.4.0'dan geçiş
`2-hesapla.py` yeniden çalıştırılmalı; sayfa yeni bir veri dosyası kullanır. **0.4.0'da kopyalanan tek kayıt bağlantıları artık o kaydı açmaz.**

## Veri ve yöntem
Veri 0.4.0 ile aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Konumlar, konular ve bağlar değişmedi. Bu bir **örneklemdir, eksiksiz bir dizin değildir**; depoda veri yoktur. Benzerlik sözcüklerden hesaplanır (TF-IDF ve LSA) ve gerçek atıflardan ayrı gösterilir.

## Bilinen sınırlılıklar
- Arama ölçümü bilinen bir kaydın yeniden bulunup bulunmadığını gösterir; sonuçların ilgililiğini bir insan değerlendirmedi.
- Yalnızca özette geçen sözcüklerle arama, o kaydı çoğunlukla bulmaz (sınamada %2).
- Seyrek adlarda ı/i yanlışı kalabilir, dışa aktarılan dosyalara da geçer; 0.4.0'da doğru olan birkaç ad da bozuldu. Kaynak göstermeden önce adları denetleyin.
- Bir çalışmanın ya da atıf bağının görünmemesi, olmadığı anlamına gelmez.
- **0.5.0'da denenen:** Windows'ta Chromium tabanlı tarayıcı, masaüstü ve telefon boyutu. Firefox, WebKit ve Zotero 0.4.0 ile denendi, yinelenmedi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.5.0/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
