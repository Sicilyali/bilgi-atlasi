# Araştırma ekranı ve yeni arama: 0.7.1 ile karşılaştırma

27 Aralık 2026, sürüm 0.8.0. Tablolardaki "Yeni" 0.8.0'dır. Veri 0.7.1 ile aynı: 115.583 kayıt. Yeni veri eklenmedi, ücretli hizmet ya da dış API kullanılmadı.

## Kısa sonuç

| Ölçü (ayarda kullanılmayan yarı) | 0.7.1 | Yeni |
|---|---|---|
| 30 araştırma sorgusu: ilk 10 sonuçta ilgili oranı | %67 | %85 |
| aynı sorgular: nDCG@10 | 0,69 | 0,86 |
| İngilizce sorgular (6): ilk 10'da ilgili oranı | %50 | %98 |
| 400 makale: atıf yaptığı çalışmaların ilk 10'da bulunması | 0,093 | 0,122 |
| aynı makaleler: ilk 50'de | 0,191 | 0,224 |
| İlk arama için inen veri (sıkıştırılmış) | 13,1 MB | 8,1 MB |
| Aramada en uzun donma | 640 ms | 245 ms |

**İlk üç satır yapay zekâ aracıyla hazırlanan ön etiketlere dayanır, bağımsız bilimsel doğrulama değildir.** Etiketler sözcük ölçütleriyle üretildi; bu, sözcük temelli bir yöntemi kayırır. Etiket gerektirmeyen atıf ölçüsünde kazanç daha küçüktür. İyileşmenin gerçek büyüklüğünü ancak insan değerlendirmesi gösterir.

## Nasıl ölçüldü

1. **64 sorgu** (`test/sorgular.mjs`): Türkçe ekler 9, İngilizce 12, eş anlam 10, çok sözcük 11, tam ifade 4, Türkçe harfsiz 3, yazım hatası 6, alanlar arası 9. Ölçütler hiçbir yöntem çalıştırılmadan yazıldı. 34 sorgu ayar, 30 sorgu sınama içindir.
2. **Atıf ölçüsü** (`test/atif-olcumu.mjs`): bir makalenin başlığı aranır, gerçekten atıf yaptığı çalışmaların sırasına bakılır. 250 makale ayar, 400 makale sınama içindir. Kaynakça da ilgililiğin tamamı değildir, bu yüzden sayılar düşüktür; yalnızca karşılaştırmaya yarar.
3. **Bilinen kaydı bulma** (`test/arama.mjs`, daha önce kullanılmamış 101 ve 202 tohumları, tür başına 130 sorgu).

| İlk 10'da bulunma | 0.7.1 | Yeni |
|---|---|---|
| üç başlık sözcüğü | %98 | %98 |
| iki başlık, bir özet sözcüğü | %65 | %69 |
| yazar adı, bir başlık sözcüğü | %96 | %99 |
| yazar soyadı, iki başlık sözcüğü | %93 | %100 |

Sınama yarısındaki türler (ilk 10'da ilgili oranı; her türde yalnızca 1–6 sorgu var, tek tek kesin sayılmaz):

| Tür | 0.7.1 | Yeni |
|---|---|---|
| Türkçe ekler | 0,55 | 0,78 |
| İngilizce sorgu | 0,50 | 0,98 |
| Eş anlam | 0,70 | 0,80 |
| Çok sözcük | 0,58 | 0,68 |
| Tam ifade | 1,00 | 0,90 |
| Yazım hatası | 0,73 | 1,00 |
| Alanlar arası | 0,85 | 0,83 |

**Gerileyenler:** tam ifadede fark, artık yalnızca ifadeyi içeren başlıkların gösterilmesinden gelir ("küçük ve orta büyüklükteki işletmeler" için 8 kayıt). "Çevre kirliliği farkındalığı" 0,7'den 0,6'ya, "roman kahramanlarında yabancılaşma" 0,5'ten 0,3'e indi. "Madencilerde akciğer hastalıkları" hâlâ zayıf (0,1), "İzmir'de kentsel ısı adaları" 0,4: iki sözcüğü tutan genel sonuçlar araya giriyor.

**Etiketlerin denetimi:** yeni aramanın 80 rastgele sonucunun başlığını aynı yapay zekâ aracı okudu; yaklaşık 74'ünde etiketle aynı görüşteydi, tartışmalı olanların hepsi "ilgili" sayılmış kayıtlardı. Bu da insan yargısı değildir. İnsan için kör bir çizelge hazır: `veri/insan-degerlendirme.csv` (514 satır, eski ve yeni sonuçlar karışık; hangi sürümden geldiği yazmaz). Depoya konmaz. İnsan yargısı isteyen 8 sorgu orada ayrıca işaretlidir.

## Denenen yöntemler

Ayar yarısı, ilk 10'da ilgili oranı / atıf ölçüsü (ilk 10):

| Yöntem | Etiket | Atıf |
|---|---|---|
| 0.7.1 (LSA + başlık sözcükleri) | 0,67 | 0,084 |
| Yalnızca LSA | ölçülmedi | 0,027 |
| BM25, yalnızca başlık | 0,64 | ölçülmedi |
| BM25, başlık + anahtar sözcük | 0,79 | 0,094 |
| + özetin tamamı | 0,91 | ölçülmedi; tarayıcıya sığmaz |
| + özetten 24 ayırt edici kök | 0,85 | 0,103 |
| + yazım düzeltme | 0,87 | 0,104 |
| **+ kavram genişletme (seçilen)** | **0,88** | **0,128** |
| seçilen + LSA | 0,89 | 0,130 (13 MB daha iner) |

Kök uzunluğu 5, 6 ve 7 harfle denendi; tam özetli dizinde 5 en iyisiydi (0,91 / 0,89 / 0,87). Tarayıcı koduna geçince seçilen yöntem ayar yarısında 0,89 ve 0,117 verdi.

**Yerel dil modeli (embedding) denenmedi.** Model dosyası indirmek izin ister; 115 bin kaydın vektörleri ile modelin kendisi de tarayıcı için ağırdır. Anlam yakınlığı bu sürümde yalnızca sözcük ve İngilizce anahtar sözcük köprüsüyle kurulur.

## Eklenenler

- **Üç giriş:** Araştır, Haritada keşfet, Kütüphanem. Adalar açılışta arkada görünür. WebGL 2 olmasa da araştırma, liste ve kütüphane çalışır.
- **Araştırmaya başla:** doğal cümle yazılır; sonuç altı öbekte gelir. Her çalışmanın altında hangi sözcüğün başlıkta, hangisinin anahtar sözcük ya da özette geçtiği yazar.
- **Kendi çalışmama benzerleri:** başlık, araştırma sorusu ya da özet yapıştırılır. Metin bilgisayardan çıkmaz, saklanmaz, adrese yazılmaz. Ekranda bunun intihal denetimi olmadığı, özgünlük ya da araştırma boşluğu kanıtlamadığı yazar. 400 makalede başlık ve özetle arandığında atıf yapılan çalışmaların ilk 10'da bulunması 0,130.
- **Okuma durumu:** Okunacak, Okunuyor, Okundu; ayrıca "Kaynakçada kullanılacak" işareti. Eski listeler olduğu gibi açılır, durumları uydurulmaz.

## Hız (aynı bilgisayar, Chromium, ikişer ölçüm)

| | 0.7.1 | Yeni |
|---|---|---|
| Harita hazır | 1187 ve 1161 ms | 848 ve 815 ms |
| İlk arama (veri yerelden) | 2740 ve 2556 ms | 2154 ve 1378 ms |
| Sonraki aramalar, ortanca | 210 ms | 150 ms |
| En uzun donma | 643 ve 640 ms | 238 ve 248 ms |

İki ölçüm küçük farklar için yetmez. Bağlantı yolu, LSA dosyasını (13 MB) artık ilk kullanıldığında indirir.

## Telefon

375×812 ve yan çevrilmiş 844×390 pencerede denendi. Araştırma ekranı 375×812'de yatay taşmıyor; araştırma, kart, kütüphane ve harita kullanılabiliyor. Alt panel yeni düğmeler yüzünden yaklaşık 50 piksel uzadı, harita o kadar küçüldü. Gerçek telefonda denenmedi.

## Sınırlar

- Harita bir örneklemdir. Sonuç çıkmaması konuda çalışma olmadığını göstermez.
- Hiçbir insan sonuçların ilgililiğini değerlendirmedi. Gerçek araştırmacılarla kullanım denemesi yapılmadı; "daha kısa sürede ulaşma" ölçülmedi.
- Özetlerden kayıt başına en çok 24 kök aranır. Özette geçen sıradan bir sözcük bulunmayabilir. Tam ifade yalnızca başlıklarda aranır.
- Kök beş harftir; "roman" ile "Romanya" gibi ayrı sözcükler karışabilir.
- Yer adı koşul sayılmaz; başka illerin çalışmaları da gelir.
- Kavram genişletme ilk sonuçlara dayanır; ilk sonuçlar yanlışsa sapmayı büyütebilir.
- Firefox, WebKit, ekran okuyucu ve gerçek telefon bu sürümle denenmedi.

## Benzer araçlar

Yalnızca açık belgeler ve tanıtımların arama özetleri okundu; araçlar tek tek denenmedi. Kullanıcı ihtiyacını ölçen bir çalışma bulunamadı.

| Araç | İşe yarayan yanı | Burada |
|---|---|---|
| [Google Scholar](https://codanics.com/google-scholar-for-literature-search/) | benzer makaleler, atıf yapanlar, etiketli kütüphane, uyarı | ilk üçü var; uyarı yok |
| [OpenAlex](https://help.openalex.org/api/searching/) | kök bulma, tam ifade, metin ve atıfla sıralama, [anlamsal arama](https://help.openalex.org/api/semantic-search/) | kök ve tam ifade var; atıf sıralamaya katılmaz |
| [Semantic Scholar](https://www.semanticscholar.org/product) | kısa özet, klasör, öneri akışı | klasör var; otomatik özet üretilmez |
| [Connected Papers](https://libguides.hkust.edu.hk/citation-chaining/citation-mapping-tools-comparison) | ortak atıfla benzerlik haritası; çizgi atıf demek değildir | benzerlik ve atıf ayrı gösterilir |
| [Litmaps, ResearchRabbit](https://libguides.hkust.edu.hk/citation-chaining/citation-mapping-tools-comparison) | başlangıç çalışmasından ağla ilerleme | bağlantı yolu ve komşular |

Buradaki fark Türkçe tezler, sonucun nedeninin yazılması ve metnin bilgisayardan çıkmamasıdır. Beş harflik kökün Türkçede ek çözümleyiciye yakın sonuç verdiği [Can ve diğerleri (2008)](https://doi.org/10.1002/asi.20750) çalışmasında bildirilir; buradaki ölçüm de beş harfi destekledi.

## Yeniden üretme

```
.venv/Scripts/python -I -X utf8 2-hesapla.py metin      # dizini yazar
.venv/Scripts/python -I -X utf8 2-hesapla.py olcum      # etiketler için metin (yerelde kalır)
node --max-old-space-size=6000 test/yargi.mjs
node test/olcum.mjs sinama ayrinti
node test/atif-olcumu.mjs sinama
```
Eski sürüm için aynı komutların başına `ARAMA=<eski arama.js yolu, .mjs uzantısıyla>` yazılır.
