**Experimental / Beta.** First public release. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

![Bilgi Atlası](https://raw.githubusercontent.com/Sicilyali/bilgi-atlasi/v0.4.0/docs/img/harita-en.webp)

## Data coverage
| | |
|---|---|
| Source | OpenAlex (CC0), downloaded on 26 December 2026 |
| Sampled from | theses and articles marked as Turkish, with an abstract |
| Downloaded | 120,013 records |
| Removed | 156 duplicates, 264 incomplete, 4,010 fully English |
| On the map | 115,583 records: 59,335 theses and 56,248 articles |
| Citation links between them | 47,842 |
| Records with a reference list in OpenAlex | 79,700 |

This is a **sample, not a complete index**. Theses and articles were sampled in about equal numbers by design, so their ratio is not the real one. The repository contains no data; the scripts download and compute it.

## Methodology
- **Sampling:** by type, in proportion to yearly counts, with a fixed seed.
- **Similarity:** words in titles and abstracts, plus OpenAlex keywords and topics, weighted with TF-IDF and reduced with LSA. No language model.
- **Topics:** 800 k-means clusters in 28 regions. Region names were written by hand.
- **Fields:** eight islands, from the OpenAlex topic of each record.
- **Citations:** taken from OpenAlex reference lists and always shown separately from similarity. Drawn only when both works are on the map.

Full description: [METHODS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.4.0/docs/METHODS.md)

## Known limitations
- A missing work, or a missing citation link, does not mean that it does not exist.
- Titles, authors and institutions may be wrong or incomplete in OpenAlex. Same-name authors can be merged, and some names have ı/i errors, also in exports.
- Similarity means shared vocabulary. It does not measure quality, influence or plagiarism.
- The distance between islands has no meaning.
- Search and clusters have not been formally evaluated.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.4.0/docs/LIMITATIONS.md)

## What works
- Search, filters by field, type, institution and year; network, topic and list views; light and dark theme; Turkish and English
- Export to BibTeX and RIS (both imported into Zotero 11) and Markdown
- Tested in Chromium, Firefox 162 and WebKit 27.2 on Windows
- A static web build without abstracts, where records link to their source: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.4.0/docs/HOSTING.md)

## Install
Python 3.11+, about 5 GB of free memory and 10 to 17 minutes of computing. The download may need a second day if the daily OpenAlex allowance runs out. See [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.4.0/README.md).

## License and citation
Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.4.0/THIRD_PARTY.md). To cite: [CITATION.cff](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.4.0/CITATION.cff).

---

# Türkçe

**Deneysel / Beta.** İlk herkese açık sürüm.

Bilgi Atlası, Türkçe tez ve makalelerin etkileşimli haritasıdır. Kendi bilgisayarınızda çalışır, açık OpenAlex künyelerinden üretilir.

## Veri kapsamı
| | |
|---|---|
| Kaynak | OpenAlex (CC0), 26 Aralık 2026'da indirildi |
| Örneklem | Türkçe işaretli ve özeti olan tez ve makaleler |
| İndirilen | 120.013 kayıt |
| Ayıklanan | 156 yinelenen, 264 eksik, 4.010 tümüyle İngilizce |
| Haritadaki | 115.583 kayıt: 59.335 tez, 56.248 makale |
| Aralarındaki atıf bağı | 47.842 |
| OpenAlex'te kaynakça listesi olan | 79.700 kayıt |

Bu bir **örneklemdir, eksiksiz bir dizin değildir**. Tez ve makaleler bilerek yakın sayıda alındı; oranları gerçek oran değildir. Depoda veri yoktur, betikler indirip hesaplar.

## Yöntem
- **Örnekleme:** türe göre ayrı, yıllık sayılarla orantılı, sabit tohumla.
- **Benzerlik:** başlık ve özet sözcükleri ile OpenAlex anahtar sözcük ve konuları; TF-IDF ve LSA. Dil modeli yok.
- **Konular:** k-ortalama ile 800 konu, 28 bölge. Bölge adları elle verildi.
- **Alanlar:** her kaydın OpenAlex konusuna göre sekiz ada.
- **Atıflar:** OpenAlex kaynakça listelerinden alınır, benzerlikten ayrı gösterilir. Yalnızca iki ucu da haritadaysa çizilir.

## Bilinen sınırlılıklar
- Bir çalışmanın ya da atıf bağının görünmemesi, olmadığı anlamına gelmez.
- Künyeler OpenAlex'te yanlış veya eksik olabilir. Aynı adlı yazarlar karışabilir; bazı adlarda ı/i yanlışı vardır ve dışa aktarılan dosyalara da geçer.
- Benzerlik ortak sözcük demektir; nitelik, etki veya intihal ölçmez.
- Adalar arasındaki uzaklığın anlamı yoktur.
- Arama ve kümeler bilimsel olarak değerlendirilmedi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.4.0/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
