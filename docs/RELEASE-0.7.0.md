**Experimental / Beta.** Sort saved works into folders and write notes on them. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

![Folders and a note in the saved list](https://raw.githubusercontent.com/Sicilyali/bilgi-atlasi/v0.7.0/docs/img/liste-en.webp)

## What is new
- **Folders:** a saved work can be in several folders. Choose a folder to list or export only its works. Deleting a folder keeps the works and their notes.
- **Notes:** write up to 5,000 characters on a saved work. The note is saved as you type and shown in the list. Removing a work that has a note asks first.
- **List file:** now carries folders and notes. Loading a file only adds; if both sides have a different note, both are kept.
- **Exports:** notes are written to BibTeX (`annote`), RIS (`N1`) and Markdown files.
- Saved works that are not on the current map are counted instead of being hidden. Changes made in another tab appear at once.

**Your notes stay in your browser. Nothing is sent anywhere.** Clearing the browser's data deletes them, so save the list to a file as a backup. Exported files contain your notes: check them before sharing.

## Upgrading from 0.6.0
Replace the files; the data does not need to be computed again. Saved works are kept, and list files from 0.5.0 and later still load. From 0.5.0, also run `2-hesapla.py metin`.

## Data coverage and methodology
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**, and the repository contains no data. Similarity is computed from words (TF-IDF and LSA) and shown separately from real citations. Search, similarity and connection paths work as in 0.6.0. [METHODS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.0/docs/METHODS.md)

## Known limitations
- Folders and notes are not synchronised between browsers or devices.
- No person has judged how relevant the search results, clusters or connection paths are.
- A connection path is a reading suggestion, not evidence that two works are related.
- Rare names can still have a wrong ı/i. Check names before citing.
- A missing work or citation link does not mean that it does not exist.
- **Tested in 0.7.0:** folders, notes, list files and exports, in a Chromium-based browser on Windows, desktop and phone size, both languages. Importing notes into Zotero was not tested. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.0/docs/LIMITATIONS.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.0/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.0/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.0/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Kaydettiğiniz çalışmaları klasörlere ayırın, üzerlerine not yazın.

![Kaydedilenlerde klasörler ve not](https://raw.githubusercontent.com/Sicilyali/bilgi-atlasi/v0.7.0/docs/img/liste-tr.webp)

## Yenilikler
- **Klasörler:** Bir çalışma birden fazla klasörde durabilir. Klasör seçilince yalnızca içindekiler listelenir ve dışa aktarılır. Klasör silinince çalışmalar ve notlar listede kalır.
- **Notlar:** Kaydedilen her çalışmaya 5.000 karaktere kadar not yazılabilir. Not yazarken kaydedilir ve listede görünür. Notu olan çalışma çıkarılırken önce sorulur.
- **Liste dosyası:** Artık klasörleri ve notları da taşır. Dosya yüklemek yalnızca ekler; iki tarafta farklı not varsa ikisi de kalır.
- **Dışa aktarma:** Notlar BibTeX (`annote`), RIS (`N1`) ve Markdown dosyalarına yazılır.
- Haritada bulunmayan kayıtlar gizlenmek yerine sayılır. Başka sekmede yapılan değişiklik hemen görünür.

**Notlarınız tarayıcınızda kalır, hiçbir yere gönderilmez.** Tarayıcı verisi temizlenirse silinir; yedek için listeyi dosyaya alın. Dışa aktarılan dosyalarda notlarınız da bulunur, paylaşmadan önce denetleyin.

## 0.6.0'dan geçiş
Dosyaları değiştirmek yeterli, veriyi yeniden hesaplamak gerekmez. Kaydedilenler korunur, 0.5.0 ve sonrasının liste dosyaları yüklenir. 0.5.0'dan geçiyorsanız `2-hesapla.py metin` komutunu da çalıştırın.

## Veri ve yöntem
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**; depoda veri yoktur. Benzerlik sözcüklerden hesaplanır (TF-IDF ve LSA) ve gerçek atıflardan ayrı gösterilir. Arama, benzerlik ve bağlantı yolu 0.6.0 ile aynıdır.

## Bilinen sınırlılıklar
- Klasörler ve notlar tarayıcılar ya da cihazlar arasında eşitlenmez.
- Arama sonuçlarını, kümeleri ve bağlantı yollarını bir insan değerlendirmedi.
- Bağlantı yolu bir okuma önerisidir, iki çalışmanın ilişkili olduğunu kanıtlamaz.
- Seyrek adlarda ı/i yanlışı kalabilir. Kaynak göstermeden önce adları denetleyin.
- Bir çalışmanın ya da atıf bağının görünmemesi, olmadığı anlamına gelmez.
- **0.7.0'da denenen:** Windows'ta Chromium tabanlı tarayıcıda klasörler, notlar, liste dosyası ve dışa aktarma; masaüstü ve telefon boyutu, iki dil. Notların Zotero'ya aktarılması denenmedi. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.7.0/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
