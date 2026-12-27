**Experimental / Beta.** A research screen, a new search, similar works for your own text, and reading statuses. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

## What is new
- **Three entrances:** *Research*, *Explore the map* and *My library*. The map is no longer needed to do research; without WebGL 2 everything except the map works.
- **Start your research:** describe a topic in your own words, in Turkish or English. Results come in six groups: most relevant, recent, often cited within this dataset, similar theses, subtopics and researchers. Each work says why it is shown.
- **Similar to my own work:** paste a title, question or abstract. The text stays in your browser: it is not sent, stored or added to the address. This is not a plagiarism check and proves neither originality nor a research gap.
- **Reading statuses:** to read, reading, read, and a separate "to cite" mark.
- **New search:** exact phrases in quotation marks, typo correction, and English queries that reach Turkish works.

## Measured against 0.7.1

| | 0.7.1 | 0.8.0 |
|---|---|---|
| Relevant results in the first ten (30 queries) | 67% | 85% |
| Cited works found in the first ten, searching an article by its title (400 articles) | 9.3% | 12.2% |
| Compressed download for the first search | 13 MB | 8 MB |
| Longest freeze during search (one computer, two runs) | 640 ms | 245 ms |

The queries and articles were not used for tuning. **The first row rests on provisional labels prepared with an AI tool. It is not independent validation,** and word-based labels may favour this word-based search. The second row needs no labels and shows a smaller gain. Some queries got slightly worse. Methods, losses and limits: [report (Turkish)](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/docs/ARASTIRMA-RAPORU.md).

## Also fixed
- Low screens, 618 titles, double punctuation in copied citations, and names and roles for screen readers. See the [changelog](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/CHANGELOG.md).

## Upgrading from 0.7.1
Replace all files and run `2-hesapla.py metin` (two to five minutes); it writes the new search index, without which search does not work. The layout, topics and similarity do not change. Saved works, folders and notes are kept. The page now opens on the research screen; old links to the map still work.

## Data coverage
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**, and the repository contains no data.

## Known limitations
- An empty search does not mean that there is no research on the topic.
- No person has judged how relevant the results are, and the screen has not been tried with real researchers.
- At most 24 distinctive word stems per abstract are searched. Exact phrases are matched in titles only. Place names are not a condition.
- Statuses, folders and notes stay in your browser and are not synchronised.
- **Tested in 0.8.0:** a Chromium-based browser on Windows, desktop and phone size. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/docs/LIMITATIONS.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** Araştırma ekranı, yeni arama, kendi metninize benzer çalışmalar ve okuma durumları.

## Yenilikler
- **Üç giriş:** *Araştır*, *Haritada keşfet* ve *Kütüphanem*. Araştırma yapmak için harita gerekmiyor; WebGL 2 yoksa harita dışındaki her şey çalışıyor.
- **Araştırmaya başlayın:** konunuzu kendi cümlenizle, Türkçe ya da İngilizce yazın. Sonuçlar altı öbekte gelir: en ilgili, yakın tarihli, veri kümesi içinde sık atıf alan çalışmalar, benzer tezler, alt konular ve araştırmacılar. Her çalışmanın neden gösterildiği yazar.
- **Kendi çalışmama benzerleri:** başlığınızı, sorunuzu ya da özetinizi yapıştırın. Metin tarayıcınızda kalır; gönderilmez, saklanmaz, adrese eklenmez. Bu bir intihal denetimi değildir; özgünlüğü ya da araştırma boşluğunu kanıtlamaz.
- **Okuma durumu:** Okunacak, Okunuyor, Okundu ve ayrı bir "Kaynakçada kullanılacak" işareti.
- **Yeni arama:** tırnak içinde tam ifade, yazım düzeltme ve Türkçe çalışmalara ulaşan İngilizce sorgular.

## 0.7.1 ile karşılaştırma

| | 0.7.1 | 0.8.0 |
|---|---|---|
| İlk 10 sonuçta ilgili oranı (30 sorgu) | %67 | %85 |
| Başlığıyla aranan makalenin atıf yaptığı çalışmaların ilk 10'da bulunması (400 makale) | %9,3 | %12,2 |
| İlk arama için inen sıkıştırılmış veri | 13 MB | 8 MB |
| Aramada en uzun donma (tek bilgisayar, iki ölçüm) | 640 ms | 245 ms |

Bu sorgular ve makaleler ayar yapılırken kullanılmadı. **İlk satır, yapay zekâ aracıyla hazırlanan ön etiketlere dayanır; bağımsız doğrulama değildir** ve sözcük temelli etiketler bu aramayı kayırıyor olabilir. İkinci satır etiket gerektirmez, orada kazanç daha küçüktür. Bazı sorgular biraz geriledi. Yöntemler ve sınırlar: [rapor](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/docs/ARASTIRMA-RAPORU.md).

## 0.7.1'den geçiş
Bütün dosyaları değiştirin ve `2-hesapla.py metin` komutunu çalıştırın (iki ile beş dakika). Bu komut yeni arama dizinini yazar; dizin olmadan arama çalışmaz. Yerleşim, konular ve benzerlik değişmez. Kaydedilenler, klasörler ve notlar korunur. Sayfa artık araştırma ekranıyla açılır; eski harita bağlantıları çalışır.

## Veri
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**; depoda veri yoktur.

## Bilinen sınırlılıklar
- Sonuç çıkmaması, konuda çalışma olmadığı anlamına gelmez.
- Sonuçların ilgililiğini bir insan değerlendirmedi; ekran gerçek araştırmacılarla denenmedi.
- Her özetten en çok 24 ayırt edici sözcük kökü aranır. Tam ifade yalnızca başlıklarda aranır. Yer adı koşul sayılmaz.
- Durumlar, klasörler ve notlar tarayıcınızda kalır, eşitlenmez.
- **0.8.0'da denenen:** Windows'ta Chromium tabanlı tarayıcı, masaüstü ve telefon boyutu. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.8.0/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
