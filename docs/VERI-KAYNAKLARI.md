# Veri kaynakları: ne kapsıyoruz, neyi ekleyebiliriz?

Son denetim: 27 Aralık 2026. Bilgiler kaynakların kendi sayfalarından alındı; bağlantılar aşağıdadır. Bu bir hukuk görüşü değildir. Koşullar değişebilir, veri çekmeden önce yeniden bakılmalıdır. Bu inceleme sırasında hiçbir kaynaktan toplu veri indirilmedi.

## Bugünkü kapsam

Bilgi Atlası Türkiye'deki bütün akademik çalışmaları **kapsamaz**. Tek kaynağı OpenAlex'tir ve oradan alınmış bir örneklemdir.

| | Kayıt |
|---|---|
| Haritadaki tez ve makaleler | 115.583 |
| OpenAlex'te Türkçe işaretli ve özeti olan bütün kayıtlar | 1.229.529 |
| OpenAlex'te Türkçe işaretli bütün kayıtlar | 2.416.107 |

Harita, OpenAlex'teki Türkçe ve özetli kayıtların yaklaşık %9'udur. OpenAlex'te hiç bulunmayan çalışmaların sayısını bilmiyoruz. Bir konunun haritada az görünmesi, o konuda az çalışma olduğunu göstermez.

## Özet

| Kaynak | Erişim | Yeniden dağıtım | Öneri |
|---|---|---|---|
| OpenAlex | açık API ve üç ayda bir tam döküm | CC0, serbest | **Önce bu genişletilsin** |
| Crossref | açık API, kayıt gerekmez | künyede serbest; özetler telifli olabilir | DOI'li makalelerde künye ve kaynakça tamamlamak için |
| DOAJ | açık API; tam döküm izinle | CC0 | makalelerde özet ve konu tamamlamak için |
| DergiPark | makine erişimi var, toplu kullanım koşulu belirsiz | makale lisansı dergiye göre değişir | yazılı izin alınmadan toplu veri çekilmesin |
| YÖK Ulusal Tez Merkezi | API bulunamadı | açık bir izin bulunamadı | yalnızca bağlantı verilsin; veri için YÖK'e sorulsun |
| Üniversite arşivleri | OAI-PMH destekleyenler var | kurumdan kuruma değişir | kurum kurum, izin yazısı görülerek |

## OpenAlex

- **Erişim:** Anahtarsız kullanımda ağ başına günde 0,10 dolarlık, ücretsiz anahtarla günde 1 dolarlık hak var. 10.000 sonuçtan ötesi için ücretsiz anahtar gerekiyor [1, 2]. Tam döküm ocak, nisan, temmuz ve ekim aylarının ikinci çarşambası ücretsiz yayımlanıyor; sıkıştırılmış boyu yaklaşık 755 GB [3].
- **Koşullar ve dağıtım:** Veri CC0 [1]. Alınabilir, değiştirilebilir, yeniden yayımlanabilir. Özet metinlerinin telifi ayrı bir sorudur; bu yüzden açık web sürümünde özet yayımlamıyoruz.
- **Kalite:** Dil, konu ve yazar eşleştirmesi otomatiktir. Haritadaki 115.583 kaydın 79.700'ünde kaynakça listesi var. Bozuk harfli ve yinelenen kayıtlar bulunuyor; ayrıntı [LIMITATIONS.md](LIMITATIONS.md) içinde.
- **Öneri:** Örneklem yerine Türkçe ve özetli tez ve makalelerin tamamı alınabilir. 1,23 milyon kayıt, 100'erlik sayfalarla yaklaşık 12.300 istek ve bugünkü fiyatla 1,23 dolarlık haktır: ücretsiz anahtarla iki günde, para ödemeden biter. Bu bir hesaptır, denenmedi. Asıl engel sayfadır: bugünkü biçim bütün başlıkları açılışta yüklüyor ve bu büyüklükte çalışmaz. Önce verinin parçalara bölünmesi gerekir.

## Crossref

- **Erişim:** API için kayıt gerekmiyor [4]. Sorgularda sınır saniyede 1 istek; e-posta bildirilirse 3 istek [5].
- **Koşullar ve dağıtım:** Crossref, üstverinin neredeyse hiçbirinin telife konu olmadığını ve her amaçla kullanılabileceğini yazıyor; özetlerin ise yayıncının ya da yazarın telifinde olabileceğini belirtiyor [4].
- **Kalite:** Veriyi üye yayıncılar kendileri girer. DOI'si olmayan çalışmalar burada bulunmaz. Haritadaki 59.335 tezin yalnızca 118'inde, 56.248 makalenin 32.626'sında DOI var.
- **Öneri:** Yeni kayıt kaynağı olarak değil, DOI'si bilinen makalelerde eksik cilt, sayı, sayfa ve kaynakçayı tamamlamak için. Ne kadar kazandıracağı küçük bir örnekle ölçülmeli.

## DOAJ

- **Erişim:** Arama API'si anahtarsız, saniyede en çok 2 istek [6]. Tam döküm e-postayla istenir, başvurular tek tek değerlendirilir; izin verilenler ayda bir güncellenen dökümü alır [7].
- **Koşullar ve dağıtım:** Dergi ve makale üstverisi CC0 [8].
- **Kalite:** Dergiler başvuruyla ve incelemeyle alınır. 27 Aralık 2026'da Türkçe yayımlanan 488 dergi ve bu dergilerden 101.516 makale vardı. Bir dergi birden çok dilde yayımlayabilir; sayı Türkçe makale sayısı değildir. Tez yoktur.
- **Öneri:** OpenAlex'te özeti eksik olan makaleleri tamamlamak için uygun. Yineleneni ayıklamak için DOI ile eşleştirilmeli.

## DergiPark

- **Erişim:** OAI-PMH ucu yanıt veriyor [9]. Ayrıca belgelenmiş bir arama API'si var, ancak bir sorguda yalnızca ilk 500 sonuca ulaşılıyor [10].
- **Koşullar:** `robots.txt` dosyası, aramanın kullanıcı adına yapılan tekil sorgular için olduğunu, toplu veri çekme, tarama ya da arşivleme için kullanılmadığını açıkça yazıyor. Araştırmacı bilgisinin toplanmasını ve tam metinlerin toplu indirilmesini de istemiyor [11]. OAI-PMH ucunun üçüncü kişilerce toplu kullanımı için bir koşul sayfası bulamadık. İzin verildiği de yasaklandığı da söylenemez.
- **Dağıtım:** Makalelerin lisansı dergiden dergiye değişir. CC BY kullanan da, ticari kullanıma kapalı olan da var.
- **Kalite:** Türkçe dergiler için en doğrudan kaynak. Üstveriyi dergiler girdiğinden düzeni dergiden dergiye değişir. Ölçmedik.
- **Öneri:** Toplu veri çekilmesin. Önce OAI-PMH ucunda verilen `oai@dergipark.org.tr` adresine kullanım amacı, sıklık ve yayımlanacak alanlar yazılarak izin istensin. DergiPark makalelerinin bir bölümü OpenAlex üzerinden zaten geliyor: haritadaki 17.873 kayıt DergiPark'a bağlanıyor.

## YÖK Ulusal Tez Merkezi

- **Erişim:** Arama ve izin verilen tezlerin tam metni ücretsiz ve üyeliksizdir [12]. Bir API, OAI-PMH ucu ya da toplu indirme seçeneği bulamadık.
- **Koşullar ve dağıtım:** Sitede "Tüm hakları saklıdır" yazıyor [13]. Künye ve özetlerin toplu alınması ya da yeniden yayımlanması için bir izin bulamadık; açık bir yasak metni de görmedik. İzin yoksa yapılmaması gerektiğini varsayıyoruz.
- **Kalite:** Lisansüstü tezler için resmî kaynak. 2018'de yayımlanan 7100 sayılı Kanun, gizlilik kararı bulunmayan tezlerin elektronik erişime açılmasını öngörüyor [12].
- **Öneri:** Otomatik tarama yapılmasın. Üstveri için `tezmerkezi@yok.gov.tr` adresine yazılsın [14]. O zamana kadar tezler OpenAlex'te göründüğü kadarıyla kalır: Türkçe işaretli 554.125 tez kaydı var, bunların YÖK'teki toplamın ne kadarı olduğunu bilmiyoruz.

## Üniversitelerin açık erişim arşivleri

- **Erişim:** Arşivler OAI-PMH ile veri verebiliyor. ULAKBİM'in Harman hizmeti (Türkiye Akademik Arşivi) bu arşivleri bir araya getiriyor; katılmak isteyen kurumlar başvuru yapıyor ve harmanlama kurallarına uyuyor [15].
- **Koşullar ve dağıtım:** Harman sayfasındaki koşullar arşivini ekleyen kurumlar içindir. Veriyi oradan almak isteyenler için bir koşul ya da lisans bulamadık. Üniversitelerin yönergeleri birbirinden farklı.
- **Kalite:** Ölçmedik. Aynı çalışma birden çok arşivde ve OpenAlex'te bulunabilir; yinelenenleri ayıklamak başlı başına bir iştir.
- **Öneri:** Önce ULAKBİM'e Harman verisinin kullanım koşulu sorulsun. Olmazsa, yönergesinde üstverinin yeniden kullanımına açıkça izin veren iki üç üniversiteyle küçük bir deneme yapılsın.

## Önerilen sıra

1. Sayfayı daha büyük veriye hazırlamak (başlıkları ve noktaları parça parça yüklemek).
2. OpenAlex'teki Türkçe ve özetli tez ve makalelerin tamamını almak.
3. DOI'si olan makaleleri Crossref ve DOAJ ile tamamlamak; kazancı önce 500 kayıtlık bir örnekte ölçmek.
4. DergiPark, YÖK ve ULAKBİM'e yazılı sormak. Yanıt gelmeden bu kaynaklardan toplu veri çekmemek.

Güncellemede dikkat: `1-cek.py` rastgele örneklem alır. Yeni bir örneklem eskisinin yerine geçerse kullanıcıların kaydettiği çalışmalar haritadan düşebilir ve izlenen konularda gerçekte yeni olmayan çalışmalar "yeni eklendi" diye görünür. Güncelleme, var olan kayıtları koruyup üzerine eklemelidir.

Her yeni kaynak için kayıt başına kaynağı ve alınma tarihi saklanmalı, kapsam uyarısı sayfada kalmalıdır.

## Bakılan sayfalar (27 Aralık 2026)

1. OpenAlex, sınırlar ve lisans: <https://help.openalex.org/how-to-use-the-api/rate-limits-and-authentication>
2. OpenAlex, anahtar: <https://help.openalex.org/api/authentication/>
3. OpenAlex, döküm: <https://help.openalex.org/access/snapshot/>
4. Crossref, REST API: <https://www.crossref.org/documentation/retrieve-metadata/rest-api/>
5. Crossref, sınırlar: <https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/>
6. DOAJ, API: <https://doaj.org/docs/api/>
7. DOAJ, döküm: <https://doaj.org/docs/public-data-dump/>
8. DOAJ, koşullar: <https://doaj.org/terms/>
9. DergiPark, OAI-PMH tanıtım yanıtı: <https://dergipark.org.tr/api/public/oai/?verb=Identify>
10. DergiPark, otomatik araçlar için kılavuz: <https://dergipark.org.tr/llms.txt>
11. DergiPark, robots.txt: <https://dergipark.org.tr/robots.txt>
12. YÖK Tez Merkezi, sık sorulan sorular: <https://tez.yok.gov.tr/UlusalTezMerkezi/sss.jsp>
13. YÖK Tez Merkezi, ana sayfa: <https://tez.yok.gov.tr/UlusalTezMerkezi/>
14. YÖK Tez Merkezi, iletişim: <https://tez.yok.gov.tr/UlusalTezMerkezi/bizeUlasin.jsp>
15. ULAKBİM, Harman: <https://veri.ulakbim.gov.tr/hizmet/12>

Kayıt sayıları OpenAlex ve DOAJ API'lerinden aynı gün birer sorguyla alındı. YÖK'ün açık erişim sayfası (`acikerisim.yok.gov.tr`) o gün açılmadı, bu yüzden ondan bilgi alınmadı.
