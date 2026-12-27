**Experimental / Beta.** Compare saved works in a table and follow a topic. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
**Comparison table.** Put saved works side by side in *My library*: work, year, method, research field, findings and your note. Method, field and findings start empty and **only you fill them in**; the app does not extract or guess them. The field from the OpenAlex classification is shown separately, with its source. Download the table as Excel (.xlsx) or CSV.

**Follow a topic.** Press *Follow this topic* on a search. After the dataset is updated, the research screen lists the works on that topic added since you last looked. No account, no e-mail: the topic and a date stay in your browser.

**Data sources reviewed.** A [report](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/docs/VERI-KAYNAKLARI.md) (Turkish) covers access, terms, redistribution and quality of OpenAlex, Crossref, DOAJ, DergiPark, the YÖK thesis centre and university archives. No new source has been added.

## Upgrading from 0.8.1
Replace all files together and run `defter.py` once; it takes a few seconds. The map and the search index do not have to be computed again. Saved works, statuses, folders and notes are kept, and old links still work. If you host the edition without abstracts, replace the whole `yayin` folder. The list file now also holds the table and followed topics; older files still load.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**: about 9% of the Turkish records with an abstract in OpenAlex. The repository contains no data.

## Known limitations
- The dataset has not been updated since topic following was added. It was tested with simulated dates only.
- Followed topics are matched by words, so a new work can be missed or be off topic. "New" means new in this dataset, not newly published.
- The table is stored in the browser only. Save the list to a file as a backup.
- In CSV, a cell that starts with `=`, `+`, `-` or `@` gets a leading apostrophe so that it cannot run as a formula. Excel files keep the text as it is.
- An empty search does not mean that there is no research on the topic. No person has judged how relevant the results are.
- **Tested in 0.9.0:** the table and topic following in a Chromium-based browser on Windows, desktop and phone size; a small sample file from the Excel export opened in Microsoft Excel. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, LibreOffice, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/docs/LIMITATIONS.md) · Changes: [CHANGELOG](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/CHANGELOG.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Kaydettiğiniz çalışmaları bir tabloda karşılaştırın, bir konuyu izleyin.

## Yenilikler
**Karşılaştırma tablosu.** *Kütüphanem* bölümünde çalışmaları yan yana koyun: çalışma, yıl, yöntem, araştırma alanı, bulgular ve notunuz. Yöntem, alan ve bulgular boş başlar ve **yalnızca siz doldurursunuz**; uygulama bunları çıkarmaz, tahmin etmez. OpenAlex sınıflamasındaki alan ayrıca, kaynağıyla gösterilir. Tablo Excel (.xlsx) ya da CSV olarak indirilir.

**Konu izleme.** Aramada *Bu konuyu izle* düğmesine basın. Veri kümesi güncellendiğinde, son bakışınızdan beri o konuya eklenen çalışmalar araştırma ekranında gösterilir. Hesap ve e-posta gerekmez; konu ve tarih tarayıcınızda durur.

**Veri kaynakları incelendi.** [Rapor](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/docs/VERI-KAYNAKLARI.md); OpenAlex, Crossref, DOAJ, DergiPark, YÖK Ulusal Tez Merkezi ve üniversite arşivlerinin erişimini, koşullarını, yeniden dağıtım iznini ve kalitesini ele alır. Yeni kaynak eklenmedi.

## 0.8.1'den geçiş
Bütün dosyaları birlikte değiştirin ve `defter.py` dosyasını bir kez çalıştırın; birkaç saniye sürer. Haritayı ve arama dizinini yeniden hesaplamak gerekmez. Kaydedilenler, durumlar, klasörler ve notlar korunur, eski bağlantılar çalışır. Özetsiz sürümü yayımlıyorsanız `yayin` klasörünün tamamını değiştirin. Liste dosyası artık tabloyu ve izlenen konuları da taşır; eski dosyalar yüklenir.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**: OpenAlex'teki özetli Türkçe kayıtların yaklaşık %9'u. Depoda veri yoktur.

## Bilinen sınırlılıklar
- Konu izleme eklendikten sonra veri kümesi güncellenmedi; özellik yalnızca yapay tarihlerle denendi.
- İzlenen konular sözcüklerle eşleştirilir; yeni bir çalışma kaçabilir ya da konu dışı olabilir. "Yeni", bu veri kümesinde yeni demektir, yeni yayımlanmış demek değildir.
- Tablo yalnızca tarayıcıda durur. Yedek için listeyi dosyaya alın.
- CSV'de `=`, `+`, `-` ya da `@` ile başlayan hücrelerin başına, formül olarak çalışmasın diye kesme işareti konur. Excel dosyasında metin olduğu gibi kalır.
- Sonuç çıkmaması, konuda çalışma olmadığı anlamına gelmez. Sonuçların ilgililiğini bir insan değerlendirmedi.
- **0.9.0'da denenen:** Windows'ta Chromium tabanlı tarayıcıda tablo ve konu izleme, masaüstü ve telefon boyutu; Excel çıktısının küçük bir örneği Microsoft Excel'de açıldı. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, LibreOffice, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.9.0/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
