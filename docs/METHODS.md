# Methods

## Sample
OpenAlex records with `language:tr`, type `dissertation` or `article`, and an abstract. Each type is sampled separately, in proportion to its yearly counts (fixed seed 2026). The thesis share on the map is therefore a design choice, not the real share. OpenAlex detects language automatically and is sometimes wrong.

## Cleaning
- Duplicates: same OpenAlex ID, same DOI, or same normalised title. The first record is kept and citations to its copies are redirected to it. Different works with an identical title are merged by mistake.
- Records without a usable title or topic are dropped, as are records whose title and abstract are both English.
- All-caps titles and names are re-cased with Turkish rules. A capital I can stand for ı or i, so the more common lower-case spelling of the same word in this data is used. If the text also contains İ, the writer told the two apart, and I becomes i only when that spelling is more than 20 times as common. Without evidence it stays ı. Names need at least three examples, and vowel harmony decides when there are none. Clustering still uses the plain Turkish rule, so the layout does not move when the spelling rule improves. Institutions in Türkiye get their Turkish name; foreign ones keep the name in OpenAlex. Missing values stay empty; nothing is filled in by guessing.
- Titles with broken encoding are repaired only when the pattern is clear (at least two signs of a wrong code page, or a double-encoded letter). A footnote mark or a single full stop at the end is removed. Clustering uses the title before these repairs.
- Author names written "Surname, Given" or "Given;Surname" are put in the order given name, surname. Titles before a name are removed in articles; in theses a name with a title is usually the supervisor and is left out. "SURNAME Given" is not turned around, because the capitalised word is often the given name. A single name field that holds several people is left out when titles show it.

## Two kinds of link
| | Similarity | Citation |
|---|---|---|
| Source | words in title and abstract, OpenAlex keywords and topic | reference list in OpenAlex |
| Meaning | "talks about similar things" | "this work cites that work" |
| Drawn | top neighbours | only when both works are on the map |
| Limits | shared vocabulary can mislead | reference lists are often missing or incomplete |

Citation *counts* shown in lists are OpenAlex totals from all works, not only those on the map.

## Similarity
Words are folded to ASCII and cut to six letters (a common shortcut for Turkish suffixes), weighted by TF-IDF, and reduced to 96 dimensions with a randomised SVD (LSA). Neighbours use 0.5 × LSA cosine + 0.8 × cosine of a 1,024-column count-sketch of the words. No language model is used yet. Above 200,000 records neighbours are searched approximately and the 96 dimensions and topic centres come from a sample of 250,000 ([how, and how well](ARCHITECTURE.md)).

## Search
BM25 over a compact inverted index (`dizin.py`, `web/arama.js`). Words are folded to ASCII and cut to five letters; a final b, d or g becomes p, t or k, so that "kitap" and "kitabı" meet. For each record the index holds all stems of the title (weight 4) and the OpenAlex keywords (weight 2), and the 24 most distinctive stems of the abstract (weight 0.6). It keeps no word order and no sentences.

- The score is multiplied by the share of the query, by word rarity, that a record covers. Generic words such as "etkisi" or "Türkiye" count a quarter.
- A word that hardly occurs in the index is also searched as the most common stem one edit away, and the page says so.
- Concept expansion: the eight most distinctive stems shared by the first ten results are added with weight 0.4. Because most keywords are English, this also links Turkish and English queries.
- Text in quotation marks is matched exactly, in titles only; endings after an apostrophe are ignored.
- An ending after an apostrophe is dropped (Atatürk'ün); if what follows is not a Turkish ending, the parts are joined (Kur'an, Mu'tezile). A single letter or digit is indexed together with its neighbour (e-ticaret, D vitamini, tip 2) in titles and keywords, not in abstracts, where single letters are mostly units.
- Author names: every query word must be found either in the record or as a full word in the author field. Given name and surname must belong to the same person. A single word that is at least half as common as a topic as it is as a name is treated as a topic.
- Long text (more than 15 different words) is reduced to its 15 most distinctive words, without numbers and inflected verbs. It never leaves the browser.

Citation counts do not affect the order. Measured on queries that were not used for tuning, against 0.7.1: relevant results in the first ten 67% → 85% (30 queries, **provisional labels prepared with an AI tool, not independent validation**, and word-based labels favour word-based methods); cited works found in the first ten 0.093 → 0.122 (400 articles, no labels). Methods compared, losses, known-record test and limits: [report (Turkish)](ARASTIRMA-RAPORU.md).

## Connection path
Between two chosen works, the page looks for the cheapest chain (Dijkstra) over three kinds of link, which are always labelled and drawn differently:

| Link | Source | Cost |
|---|---|---|
| Citation, either direction | reference lists in OpenAlex | 1 |
| Shared author | same OpenAlex author ID | 1.2 or more; grows with the number of the author's works, and when the two texts are far apart |
| Similarity | the eight nearest neighbours of each work | 1.4 + 3.5 × (1 − LSA cosine) |

Works with many citation links cost more to pass through; otherwise most paths would run through a few methods papers. Author IDs with more than 150 works are skipped, because they are probably several people. A similarity or author link with cosine under 0.5 is marked in the card. "Another path" makes the works already used expensive and searches again. The costs were set by hand while looking at examples. The code is in `web/yol.js`; `test/yol.mjs` checks that no cheaper path exists.

`node test/yol.mjs 70 <seed>` with seeds 11, 12 and 13, 210 random pairs:

| Links used | Pairs with a path | Median steps |
|---|---|---|
| all | 210 (100%) | 7 |
| citations and authors | 29 (14%) | 10 to 12 |
| citations only | 13 (6%) | 9 to 13 |

Every step was checked against the raw link data; none was wrong. This says nothing about how useful the paths are: with similarity links almost any two works can be joined, so a path alone is not evidence of a relation. In these runs about 60% of the steps were computed similarity.

## Spelling test
Correctly written words were turned into capitals and restored, using spellings collected from the other half of the data.

| Wrong ı/i | Before | Now |
|---|---|---|
| Titles, capitals without İ (BILGI) | 22.2% | 3.4% |
| Titles, correct Turkish capitals (BİLGİ) | 0.1% | 0.2% |
| Names, capitals without İ | 32.9% | 19.1% |
| Names, correct Turkish capitals | 0.9% | 0.7% |

We estimate that about nine in ten all-caps titles and names were typed with correct Turkish capitals. Some of the "errors" in names are spellings such as Yilmaz in the source. The rule changed 1,524 titles and 263 author names on the map; a few of those names are now wrong where they were right before.

## Clusters and layout
Spherical k-means gives 800 topics, then 28 regions over the topic centres. Topic names are the most distinctive title words. Region names are written by hand. Topics are placed by how strongly their records link to each other (a UMAP-like optimisation), pushed apart as discs, and records are arranged around their topic. Distance inside a topic is only a rough guide.

Topics are then moved to eight islands, one per field (`adalar.py`). The field comes from the OpenAlex topic of the records. Topics keep their relative position inside an island. **Distance between islands has no meaning**; it only keeps the map readable. The curves between islands are the 420 strongest topic pairs from different fields, counted by similarity links between their records. The whole layout is mirrored, if needed, so that no island sits under the legend; mirroring does not change distances.

## Authors and institutions
Authors are matched by OpenAlex author ID, which can merge or split people. All records in the current build were downloaded on 26 December 2026 with IDs and reference fields. For theses, an advisor listed as an author is removed when marked as such, otherwise not.

## Checks still missing
See also [known limitations](LIMITATIONS.md).

No person has judged search results or clusters. A blind sheet for people to rate old and new results exists locally. Planned: those ratings, and cluster stability across seeds.

## Followed topics
`defter.py` keeps a ledger of the day each OpenAlex ID first entered the dataset. A known ID never gets a new date, and a record that leaves and returns is not new. The browser stores a topic with the date of the data last seen. When the data is newer, the topic is searched again; a work is listed if it entered after that date and its score is at least 0.7 of the fifth best result. Result grouping uses 0.4, but in a notification an unrelated work is worse than a missing one. The value was chosen by reading the results of seven topics, not by a labelled test.

`parca.py` creates the ledger if existing data has none. An update must add to the existing records. `1-cek.py` draws a random sample; replacing the old sample with a new one would report works as new that are only newly drawn.
