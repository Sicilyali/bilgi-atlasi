# Bilgi Atlası: kısa Türkçe kılavuz

Türkçe tez ve makalelerin etkileşimli bağlantı haritası. Bir konuyu ararsın, haritada nerede durduğunu görürsün, benzer çalışmaları ve gerçek atıfları izlersin.

![Bilgi Atlası, sekiz bilim alanı](img/harita-tr.webp)

Konu görünümü:

![800 konu ve aralarındaki bağlar](img/konular-tr.webp)

## Kullanım
1. Python 3.11 veya üstünü kur, bu klasörde `python -m venv .venv`, sonra `.venv/Scripts/python -m pip install -r requirements.txt` çalıştır.
2. Veriyi indir: `python -I -X utf8 1-cek.py`. OpenAlex'in günlük hakkı biterse ertesi gün aynı komutu yeniden çalıştır; kaldığı yerden sürer.
3. Haritayı hesapla: `.venv/Scripts/python -I -X utf8 2-hesapla.py` (10-17 dakika, en çok 5 GB bellek).
4. Aç: `Haritayi-Ac.cmd` dosyasına çift tıkla. Harita yalnızca bu bilgisayardan görülür. Kapatmak için siyah pencereyi kapat.

Hesaptan sonra `ADSIZ` yazan bölgelerin adını `ana-adlar.json` dosyasına ekle, `2-hesapla.py adlar` ile uygula.

## Bilinen sınırlılıklar
- **Harita bir örneklemdir**, Türkiye'deki bütün yayınları kapsamaz. Burada bulunmaması, çalışmanın olmadığı anlamına gelmez.
- Tez ve makaleler bilerek yakın sayıda alındı; aralarındaki oran gerçek oran değildir.
- Bilgiler OpenAlex'ten gelir, yanlış veya eksik olabilir. Aynı adlı yazarlar karışabilir.
- Kaynakça listeleri çoğu zaman eksiktir. Atıf bağı görünmemesi, atıf olmadığı anlamına gelmez.
- Benzerlik ortak sözcüklerden hesaplanır; nitelik, etki veya intihal ölçüsü değildir.
- Test edilmeyenler: gerçek Safari, gerçek telefon, Obsidian uygulaması. Firefox, WebKit (Safari'nin motoru) ve Zotero 11 denendi.
- Adalar arasındaki uzaklığın anlamı yoktur, okunaklılık içindir.

Tam liste İngilizcedir: [LIMITATIONS.md](LIMITATIONS.md).

## Hazırlayan, lisans ve iletişim
Telif hakkı (c) 2026 Yunus Yıldırım. Kod AGPL-3.0, belgeler CC BY 4.0. Akademik atıf için: [CITATION.cff](../CITATION.cff). Veri ve görsellerin koşulları [THIRD_PARTY.md](../THIRD_PARTY.md) dosyasındadır. İletişim: yunus@yunusyildirim.net · [yunusyildirim.net](https://yunusyildirim.net)
