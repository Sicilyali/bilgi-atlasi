# Bilgi Atlası

[English](README.md) · **Türkçe**

> **Deneysel / Beta.** Sürüm 0.10.0. Harita, bilinen eksikleri olan bir örneklemdir; araması ve kümeleri bilimsel olarak değerlendirilmedi. Literatür taramasında tek kaynak olarak ya da yayın performansı ölçmek için kullanmayın. Bkz. [bilinen sınırlılıklar](#bilinen-sınırlılıklar).

Türkçe tez ve makalelerin etkileşimli bilgi haritası. Açık [OpenAlex](https://openalex.org) künyelerinden üretilir.

![Araştırma ekranı: bir konu için çalışmalar, tezler ve alt konular; her birinin neden gösterildiği yazar](docs/img/arastir-tr.webp)

*Harita görünümü:*

![Türkçe tez ve makalelerin haritası, sekiz bilim alanı](docs/img/harita-tr.webp)

*Konu görünümü:*

![800 konu ve aralarındaki bağlar](docs/img/konular-tr.webp)

*İki çalışma arasında bağlantı yolu:*

![Yedi adımlık yol; atıf, ortak yazar ve benzerlik ayrı çizilir](docs/img/yol-tr.webp)

Bir konu arayın, haritada nerede durduğunu görün, **gerçek atıfları** ve **metin benzerliğini** birbirinden ayrı iki bağ türü olarak izleyin.

## Neler yapar

- Konunuzu kendi cümlenizle yazıp başlama: en ilgili, yakın tarihli ve sık atıf alan çalışmalar, tezler, alt konular ve araştırmacılar; her birinin neden gösterildiği yazar.
- Kendi başlığınıza, sorunuza ya da özetinize benzer çalışmalar; metniniz tarayıcıdan çıkmaz.
- Konu, başlık veya yazar araması. İngilizce sorgular, OpenAlex anahtar sözcükleri sayesinde Türkçe kayıtlara da ulaşır.
- Üç görünüm: ağ, konular ve liste.
- Her bilim alanı ayrı bir ada. Uzaktan her konunun en çok atıf alan kayıtları görünür, yakınlaştıkça hepsi gelir.
- İki bağ türü: *Benzerlik* (metinden hesaplanır) ve *Atıf* (kaynakçalardan alınır).
- İki çalışma arasında bağlantı yolu; her adımın türü yazılır: gerçek atıf, ortak yazar veya hesaplanan benzerlik.
- Yazarların iş birliği ağı, varsa ORCID bağlantısı.
- Süzgeçler: alan, tez veya makale, kurum, yıl aralığı.
- Yalnızca tarayıcıda tutulan, okuma durumlu, klasörlü ve notlu kütüphane; dosyaya alınıp başka tarayıcıda yüklenebilir.
- Karşılaştırma tablosu: yöntem, araştırma alanı, bulgu ve not. Hücreleri siz doldurursunuz; Excel ve CSV olarak indirilir.
- Konu izleme: veri kümesi güncellenince konunuza eklenen çalışmalar gösterilir. Hesap gerekmez.
- BibTeX, RIS (Zotero) ve Markdown (Obsidian) olarak dışa aktarma.
- Açık ve koyu tema, telefon düzeni, Türkçe ve İngilizce arayüz.

## Kurulum

Python 3.11 veya üstü ve WebGL 2 destekleyen bir tarayıcı gerekir (Chromium, Firefox 162 ve WebKit 27.2'de denendi). Depoda veri yoktur; veriyi aşağıdaki komutlar indirip hesaplar.

```
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt   # Linux/macOS: .venv/bin/python
python -I -X utf8 1-cek.py          # OpenAlex'ten örneklem indirir
.venv/Scripts/python -I -X utf8 2-hesapla.py      # benzerlik, konular, yerleşim; 10-17 dakika, yaklaşık 5 GB bellek
python -I -X utf8 ac.py             # yalnızca bu bilgisayarda açar: 127.0.0.1:8793
```

- OpenAlex'in günlük indirme hakkı biterse ertesi gün `1-cek.py` komutunu yeniden çalıştırın; kaldığı yerden sürer.
- Windows'ta son komut yerine `Haritayi-Ac.cmd` dosyasına çift tıklayabilirsiniz.
- Hesaptan sonra `ADSIZ` yazan bölgelerin adını `ana-adlar.json` dosyasına ekleyip `2-hesapla.py adlar` ile uygulayın.

## Veri

| Güncel sürüm | |
|---|---|
| Haritadaki kayıt | 115.583 (59.335 tez, 56.248 makale) |
| Ayıklamadan önce indirilen | 120.013 |
| Kayıtlar arasındaki gerçek atıf bağı | 47.842 |
| OpenAlex'te kaynakça listesi olan kayıt | 79.700 |
| Veri tarihi | 26 Aralık 2026 |

Künyeler OpenAlex'ten alınır (CC0). Tam metin hiçbir zaman indirilmez. Yerel sayfa kısa bir özet parçası gösterir; herkese açık web sürümünde özet yoktur, kayıtlar kaynağına bağlanır.

## Yöntem, kısaca

1. **Örneklem:** OpenAlex'te Türkçe işaretli ve özeti olan tez ve makalelerden, yıllara göre orantılı seçim.
2. **Ayıklama:** Yinelenen, eksik ve tümüyle İngilizce kayıtlar çıkarılır.
3. **Benzerlik:** Başlık, özet ve anahtar sözcüklerden TF-IDF ve LSA ile hesaplanır. Dil modeli kullanılmaz.
4. **Konular:** k-ortalama ile 800 konu ve 28 bölge. Bölge adları elle verildi.
5. **Atıflar:** OpenAlex kaynakça listelerinden, yalnızca iki ucu da haritadaysa çizilir.

Ayrıntı (İngilizce): [METHODS.md](docs/METHODS.md).

## Bilinen sınırlılıklar

- **Harita bir örneklemdir**, Türkiye'deki bütün yayınları kapsamaz (kaynaklar ve olasılıklar: [VERI-KAYNAKLARI.md](docs/VERI-KAYNAKLARI.md)). Burada bulunmaması, çalışmanın olmadığı anlamına gelmez.
- Tez ve makaleler bilerek yakın sayıda alındı; aralarındaki oran gerçek oran değildir.
- Bilgiler OpenAlex'ten gelir, yanlış veya eksik olabilir. Aynı adlı yazarlar karışabilir, seyrek geçen bazı adlarda ı/i yanlışı kalabilir.
- 115.583 kaydın yalnızca 79.700'ünde kaynakça listesi var. Atıf bağı görünmemesi, atıf olmadığı anlamına gelmez.
- Benzerlik ortak sözcüklerden hesaplanır; nitelik, etki veya intihal ölçüsü değildir.
- Adalar arasındaki uzaklığın anlamı yoktur, okunaklılık içindir.
- Arama otomatik sınamalarla ve yapay zekâ aracıyla hazırlanan ön etiketlerle ölçüldü ([yöntem](docs/METHODS.md#search)); sonuçların ilgililiğini bir insan değerlendirmedi.
- **Test edilmeyenler:** gerçek Safari, gerçek telefon, Obsidian uygulaması, ekran okuyucular.

Tam liste (İngilizce): [LIMITATIONS.md](docs/LIMITATIONS.md).

## Belgeler

[Mimari](docs/ARCHITECTURE.md) · [Web sürümünü siteye ekleme](docs/HOSTING.md) · [Lisanslar](docs/LICENSING.md) · [Üçüncü taraf içerik](THIRD_PARTY.md) · [Sürüm notları](docs/RELEASE-0.10.0.md) · [Yol haritası](ROADMAP.md) · [Değişiklikler](CHANGELOG.md)

## Lisans

Copyright (c) 2026 Yunus Yıldırım

| Bölüm | Lisans |
|---|---|
| Kod | [AGPL-3.0](LICENSE) |
| Belgeler ve ekran görüntüleri | [CC BY 4.0](LICENSE-docs) |
| Veri, özetler ve arka plan görseli | yukarıdaki iki lisansın dışında; bkz. [THIRD_PARTY.md](THIRD_PARTY.md) |

## Hazırlayan

Yunus Yıldırım

- Web: https://yunusyildirim.net
- İletişim: yunus@yunusyildirim.net
- GitHub: https://github.com/Sicilyali

## Atıf

Yıldırım, Yunus (2026). *Bilgi Atlası* (sürüm 0.10.0) [Bilgisayar yazılımı, beta]. https://github.com/Sicilyali/bilgi-atlasi

BibTeX için [İngilizce README](README.md#citation), makinece okunur künye için [CITATION.cff](CITATION.cff). Veriyi kullanırken OpenAlex'e de atıf verin: [arXiv:2205.01833](https://doi.org/10.48550/arXiv.2205.01833).
