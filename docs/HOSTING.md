# Public web build

`web/` is the local map and shows short abstract excerpts. **Do not host it.** Build the public version instead:

```
python -I -X utf8 4-web-surumu.py
```

The result is `yayin/`: static files only, no server program, database, cookies or outside requests.

| | Local map `web/` | Public build `yayin/` |
|---|---|---|
| Abstract excerpt | up to 280 characters | removed |
| Title, authors, year, institution, journal, keywords, DOI | yes | yes |
| Search index: up to 24 five-letter word stems per abstract, unordered | yes | yes |
| Link to the source | yes | yes, with a note that the abstract is there |

The script searches the output for text from the removed abstracts and deletes the build if it finds any. Abstracts were still used on the author's computer to compute similarity; the published vectors are numbers, and the search index holds unordered word beginnings, not sentences.

## Türkçe: siteye ekleme
1. `yayin/` klasörünün **içindekileri** sitede bir alt klasöre koyun, örneğin `/projeler/bilgi-atlasi/`. Bütün yollar görelidir, ayar gerekmez.
2. Adres `/` ile bitmeli. Sayfa HTTPS üzerinden, düz dosya olarak sunulmalı.
3. Sıkıştırma açık olmalı (gzip veya Brotli). `.json` ve `.bin` dosyaları da sıkıştırılırsa ilk yükleme yaklaşık yarıya iner.
4. `iframe` yerine ayrı sayfa olarak bağlantı verin; harita ekranın tamamını kullanır.
5. `veri/` güncellenince klasörü bütünüyle değiştirin; eski ve yeni parçalar karışmasın. `index.html` ve `veri/ozet.json` için uzun önbellek süresi vermeyin, öteki veri dosyalarının adresi veriyle birlikte değişir.
   Klasörde yaklaşık 2.500 dosya vardır; barındırma hizmetinin dosya sayısı sınırına bakın.
6. Klasör `web/` değil, `yayin/` olmalı. `web/` özet parçaları içerir.

Third-party rights and removal requests: yunus@yunusyildirim.net
