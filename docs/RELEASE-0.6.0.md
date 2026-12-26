**Experimental / Beta.** Choose two works and see how they connect, with the reason for every step. [Türkçe sürüm notları aşağıda](#türkçe).

Bilgi Atlası is an interactive map of Turkish-language theses and articles. It runs on your own computer and is built from open OpenAlex metadata.

![Connection path](https://raw.githubusercontent.com/Sicilyali/bilgi-atlasi/v0.6.0/docs/img/yol-en.webp)

## What is new: connection path
Open a work, press "Find a path from here", open a second work and press "Find the path to here". The chain is drawn on the map and explained in the card.

| Kind of step | On the map | What the card says |
|---|---|---|
| Real citation | solid line | which work cites which |
| Shared author | dotted line | the author's name, with a warning when the topics are far apart |
| Computed similarity | dashed line | shared words where there are any, and a mark on weak links |

- Link types can be switched off, for example to follow citations only.
- "Another path" looks for a different chain.
- A path can be shared as a link, and its works can be saved to your list.

## How often is there a path?
210 random pairs, three seeds of `test/yol.mjs`:

| Links used | Pairs with a path | Median steps |
|---|---|---|
| all | 100% | 7 |
| citations and authors | 14% | 10 to 12 |
| citations only | 6% | 9 to 13 |

Every step was checked against the raw link data and none was wrong. About 60% of the steps were computed similarity. **With similarity links almost any two works can be joined, so a path is a reading suggestion, not evidence that the works are related or that one influenced the other.**

## Upgrading from 0.5.1
Replace the files; the data does not need to be computed again. From 0.5.0, also run `2-hesapla.py metin`.

## Data coverage and methodology
The same data as before: 115,583 records (59,335 theses, 56,248 articles) and 47,842 citation links from OpenAlex (CC0), downloaded on 26 December 2026. This is a **sample, not a complete index**, and the repository contains no data. Similarity is computed from words (TF-IDF and LSA). Link costs and the test are described in [METHODS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.6.0/docs/METHODS.md)

## Known limitations
- No person has judged how useful the paths are. The link costs were set by hand while looking at examples.
- Citation links are sparse: 72,996 of the 115,583 records have none on the map.
- A shared author can be two people with the same name.
- Filters do not apply to the path.
- A missing work, link or path does not mean that it does not exist.
- **Tested in 0.6.0:** the connection path, in a Chromium-based browser on Windows, desktop and phone size, both languages. Firefox, WebKit and Zotero were last tested with 0.4.0.
- **Not tested:** Safari itself, a real phone, the Obsidian app, screen readers.

Full list: [LIMITATIONS.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.6.0/docs/LIMITATIONS.md) · Install: [README](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.6.0/README.md) · Hosting without abstracts: [HOSTING.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.6.0/docs/HOSTING.md)

Code AGPL-3.0, documentation CC BY 4.0. Data and the background image have their own terms: [THIRD_PARTY.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.6.0/THIRD_PARTY.md).

---

# Türkçe

**Deneysel / Beta.** İki çalışma seçin, birbirine nasıl bağlandığını her adımın gerekçesiyle görün.

![Bağlantı yolu](https://raw.githubusercontent.com/Sicilyali/bilgi-atlasi/v0.6.0/docs/img/yol-tr.webp)

## Yenilik: bağlantı yolu
Bir çalışmayı açıp "Buradan yol bul"a basın, ikinci çalışmayı açıp "Buraya yol bul" deyin. Yol haritada çizilir, kartta açıklanır.

- **Gerçek atıf** (düz çizgi): hangi çalışmanın hangisini kaynak gösterdiği yazılır.
- **Ortak yazar** (noktalı çizgi): yazarın adı yazılır; konular çok uzaksa uyarı gösterilir.
- **Hesaplanan benzerlik** (kesikli çizgi): varsa ortak sözcükler gösterilir, zayıf bağlar işaretlenir.

Bağ türleri kapatılabilir, başka bir yol istenebilir, yol bağlantı olarak paylaşılabilir ve yoldaki çalışmalar listeye kaydedilebilir.

## Ne sıklıkta yol bulunuyor?
210 rastgele çiftte bütün bağlarla %100 (ortanca 7 adım), atıf ve ortak yazarla %14, yalnızca atıfla %6. Bütün adımlar ham veriyle karşılaştırıldı, yanlış bağ çıkmadı. Adımların yaklaşık %60'ı hesaplanan benzerliktir. **Benzerlik açıkken neredeyse her iki çalışma birbirine bağlanır; bu yüzden yol bir okuma önerisidir, çalışmaların ilişkili olduğunu ya da birbirini etkilediğini kanıtlamaz.**

## 0.5.1'den geçiş
Dosyaları değiştirmek yeterli, veriyi yeniden hesaplamak gerekmez. 0.5.0'dan geçiyorsanız `2-hesapla.py metin` komutunu da çalıştırın.

## Veri ve yöntem
Veri aynı: 26 Aralık 2026'da OpenAlex'ten (CC0) indirilen 115.583 kayıt (59.335 tez, 56.248 makale) ve 47.842 atıf bağı. Bu bir **örneklemdir, eksiksiz bir dizin değildir**; depoda veri yoktur.

## Bilinen sınırlılıklar
- Yolların ne kadar yararlı olduğunu bir insan değerlendirmedi. Bağ bedelleri örneklere bakılarak elle belirlendi.
- Atıf bağları seyrektir: 115.583 kaydın 72.996'sının haritada hiç atıf bağı yok.
- Ortak yazar, aynı adlı iki ayrı kişi olabilir.
- Süzgeçler yola uygulanmaz.
- Bir çalışmanın, bağın ya da yolun görünmemesi, olmadığı anlamına gelmez.
- **0.6.0'da denenen:** Windows'ta Chromium tabanlı tarayıcıda bağlantı yolu; masaüstü ve telefon boyutu, iki dil. Firefox, WebKit ve Zotero en son 0.4.0 ile denendi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Kurulum ve ayrıntılar: [README.tr.md](https://github.com/Sicilyali/bilgi-atlasi/blob/v0.6.0/README.tr.md)

Copyright (c) 2026 Yunus Yıldırım · https://yunusyildirim.net
