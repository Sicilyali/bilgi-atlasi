**Experimental / Beta.** No new features: corrected author names, faster search and better handling of errors. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is fixed
**Author names, also in exports**
- 668 names written "Surname, Given" are now "Given Surname". Earlier versions exported them wrongly to BibTeX and RIS. **If you exported references before, check these names.**
- Authors of articles whose name began with a title such as "Arş. Gör." or "Dr." were missing. 355 records got authors back; records without any author fell from 299 to 185.
- Capitalised surnames ("Volkan ALKAN") are written normally. About 20,000 names changed in total.

**Speed** (one computer, same conditions)

| | 0.7.0 | 0.7.1 |
|---|---|---|
| Longest freeze during the first search | 458 ms | 120 ms |
| Search with a long title | 342 ms | 204 ms |
| Thesis/article filter | 40 ms | 19 ms |
| First search in total | 532 ms | 673 ms |

The first search takes slightly longer, but the page no longer freezes and says "Searching". The ranking is identical.

**Links and errors**
- A link pasted into a tab that already shows the map now opens.
- A link to a place on the map shows the same place on a phone and on a computer. Place links made on a phone with an older version open somewhere else; links to a work are not affected.
- The map reloads itself if the browser loses the graphics card. A failed download is tried once more. Mixed data files are reported.
- BibTeX: `~`, `^` and `\` are escaped correctly.

## Upgrading from 0.7.0
Replace the files and run `2-hesapla.py metin` (one to two minutes) to get the corrected names. The layout, topics and similarity do not change. Saved works, folders and notes are kept.

## Data coverage and methodology
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**, and the repository contains no data. Similarity is computed from words (TF-IDF and LSA) and shown separately from real citations. The rules for names are in [METHODS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.1/docs/METHODS.md).

## Known limitations
- A few names still have the surname first or hold several people in one field. Rare names can have a wrong ı/i. Check names before citing.
- No person has judged how relevant the search results, clusters or connection paths are.
- A connection path is a reading suggestion, not evidence that two works are related.
- Folders and notes stay in your browser and are not synchronised.
- A missing work or citation link does not mean that it does not exist.
- **Tested in 0.7.1:** search, exports, failed downloads and loss of the graphics card in a Chromium-based browser on Windows; map links also at phone size. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.1/docs/LIMITATIONS.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.1/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.1/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.1/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Yeni özellik yok: yazar adları düzeltildi, arama hızlandı, hata durumları iyileştirildi.

## Düzeltilenler
**Yazar adları (dışa aktarmada da)**
- "Soyad, Ad" biçimindeki 668 ad artık "Ad Soyad". Önceki sürümler bunları BibTeX ve RIS dosyalarına yanlış yazıyordu. **Daha önce kaynakça aktardıysanız bu adları denetleyin.**
- Adı "Arş. Gör." ya da "Dr." gibi bir unvanla başlayan makale yazarları eksikti. 355 kayda yazarları geri geldi; yazarsız kayıt 299'dan 185'e indi.
- Büyük harfli soyadları ("Volkan ALKAN") olağan biçimde yazılıyor. Toplam yaklaşık 20.000 ad değişti.

**Hız** (tek bilgisayar, aynı koşullar)

| | 0.7.0 | 0.7.1 |
|---|---|---|
| İlk aramada en uzun donma | 458 ms | 120 ms |
| Uzun başlıkla arama | 342 ms | 204 ms |
| Tez/makale süzgeci | 40 ms | 19 ms |
| İlk aramanın toplam süresi | 532 ms | 673 ms |

İlk arama biraz uzadı, ama sayfa artık donmuyor ve "Aranıyor" yazıyor. Sonuç sıralaması aynı.

**Bağlantılar ve hatalar**
- Harita açıkken aynı sekmeye yapıştırılan bağlantı artık açılıyor.
- Konum bağlantısı telefonda ve bilgisayarda aynı yeri gösteriyor. Eski sürümde telefondan paylaşılan konum bağlantıları başka yere açılır; çalışma bağlantıları etkilenmez.
- Ekran kartı bağlantısı koparsa harita kendini yeniler. Başarısız indirme bir kez daha denenir. Karışık veri dosyaları bildirilir.
- BibTeX'te `~`, `^` ve `\` doğru yazılıyor.

## 0.7.0'dan geçiş
Dosyaları değiştirin ve düzeltilmiş adlar için `2-hesapla.py metin` komutunu çalıştırın (bir iki dakika). Yerleşim, konular ve benzerlik değişmez. Kaydedilenler, klasörler ve notlar korunur.

## Veri ve yöntem
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**; depoda veri yoktur. Benzerlik sözcüklerden hesaplanır (TF-IDF ve LSA) ve gerçek atıflardan ayrı gösterilir.

## Bilinen sınırlılıklar
- Az sayıda adda soyadı hâlâ başta ya da birkaç kişi tek alanda. Seyrek adlarda ı/i yanlışı kalabilir. Kaynak göstermeden önce adları denetleyin.
- Arama sonuçlarını, kümeleri ve bağlantı yollarını bir insan değerlendirmedi.
- Bağlantı yolu bir okuma önerisidir, iki çalışmanın ilişkili olduğunu kanıtlamaz.
- Klasörler ve notlar tarayıcınızda kalır, eşitlenmez.
- Bir çalışmanın ya da atıf bağının görünmemesi, olmadığı anlamına gelmez.
- **0.7.1'de denenen:** Windows'ta Chromium tabanlı tarayıcıda arama, dışa aktarma, kopan indirme ve ekran kartı kaybı; konum bağlantıları telefon boyutunda da. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.1/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
