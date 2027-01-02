# Known limitations

[Türkçe özeti](../README.tr.md#bilinen-sınırlılıklar)

Bilgi Atlası is **experimental / beta** software.

## Coverage
- **It is a sample.** The map does not contain every Turkish thesis or article. A missing work or an empty search does not mean that nothing exists.
- Only records with an abstract and marked as Turkish in OpenAlex are sampled. OpenAlex detects language automatically and is sometimes wrong.
- Theses and articles are sampled in about equal numbers by design. The map cannot be used to compare how many of each exist.
- Work by Turkish institutions in other languages is not included.

## Data quality
- Titles, authors, institutions and years come from OpenAlex and may be wrong or missing. Nothing is filled in by guessing.
- Two people can be merged into one author, or one person split into several. Same-name authors are the usual case.
- All-caps titles and names are re-cased automatically. Most ı/i are now restored from the usual spelling, but rare names and foreign words can still be wrong, also in exports. Names that OpenAlex itself writes without Turkish letters (Yilmaz) are left as they are. A few names still have the surname first or hold several people in one field. Check names before citing.
- Different works with the same title are merged as duplicates.
- The page shows retraction only when OpenAlex marks it. No record in this sample is marked, which does not prove that none was retracted.

## Citations
- OpenAlex has a reference list for 79,700 of the 115,583 records, and some lists are incomplete. Only 42,587 records have a citation link on the map. Having no citation link does not mean that a work was not cited.
- A link is drawn only when both works are on the map. Citation counts in lists are OpenAlex totals and are therefore larger.

## Similarity and layout
- Similarity comes from shared words, not from understanding. It says nothing about quality, agreement or influence, and it is not a plagiarism check.
- Topics are automatic clusters. Region names are written by hand and simplify what is inside.
- The field of a record comes from its OpenAlex topic. Business, economics and psychology are counted under social sciences.
- The distance between islands has no meaning, and a flat map always distorts some neighbours.
- Search was checked with automatic tests and provisional labels prepared with an AI tool ([methods](METHODS.md#search)); no person has judged the relevance of results. Clusters have not been evaluated.
- Search sees titles, authors, keywords and at most 24 word stems from each abstract, so a common word in an abstract may not be found. Five-letter stems sometimes mix different words. Single letters are not searched in abstracts. Place names are not a condition: a query with "İzmir" also returns other cities.
- "Similar to my own work" compares words. It is not a plagiarism check and proves neither originality nor a research gap.

## Tested and not tested (26 December 2026)
| What | Result |
|---|---|
| Chromium-based browser, Windows | 0.5.0 tested, desktop and phone size; for 0.5.1 search, DOI lookup and links were tested on desktop; for 0.6.0 the connection path was tested on desktop and at phone size; for 0.7.0 folders and notes were tested the same way; for 0.7.1 search, exports, failed downloads and loss of the graphics card were tested on desktop, map links also at phone size; for 0.8.0 also with a phone-sized window held sideways and at 200% zoom; the new research, library and similar-work screens on desktop and at phone size; for 0.8.1 search and the Back button on desktop and at phone size; for 0.9.0 the comparison table and topic following on desktop and at phone size; for 0.10.0 all main screens, exports and interrupted loading on desktop, search and cards at phone size; for 0.10.2 the connection path on desktop; for 0.10.3 loading, lists and a path link on desktop, the research screen also at phone size; for 0.10.4 loading, the map, a search and a card on desktop, the map also at phone size; for 0.10.5 searches on desktop |
| Firefox 162, Windows | **0.4.0** tested, not repeated since: opening, three views, search, card, exports, saving, filters, wheel zoom, themes, both languages, phone size |
| WebKit 27.2, the engine of Safari, on Windows | same steps passed with 0.4.0, not repeated since |
| **Safari itself on macOS or iOS** | **not tested**; needs an Apple device. Trackpad pinch and touch may behave differently |
| **A real phone** | **not tested**; only a phone-sized window |
| Zotero 11, RIS (0.4.0 export; the format has not changed) | 500 of 500 records imported with the right type, title and date |
| Zotero 11, BibTeX | 60 of 60 imported (first 60 of a 500-record file); the other 440 checked for structure only |
| **Obsidian app** | **not tested**; front matter, link syntax and file names of the Markdown export were checked by script |
| Screen readers, high contrast mode | not tested; names, roles and sizes of controls were checked by script |

## Software
- A connection path is a reading suggestion, not proof of influence. Most steps are computed similarity; only 6% of random pairs are joined by citations alone. A shared author can be two people with the same name. No person has judged the paths.
- Reading statuses, folders, notes, the comparison table and followed topics are stored only in the browser. Clearing its data deletes them, and nothing is synchronised between devices. Save the list to a file as a backup. Exported files contain your notes; check them before sharing.
- The first load is 1.2 MB and a search adds about 0.5 MB; titles arrive in pieces, so on a slow connection a list first shows “…”. The first connection path needs about 2.5 MB of link data, sometimes over 4 MB, in 5 to 10 rounds of requests. Slow connections were only simulated: at 4 Mbit/s the page takes about 3 s to open and a first search two to three seconds. The page was tested with a million copied records and the computation with 1.1 million synthetic ones, never with real data of that size ([details](ARCHITECTURE.md)).
- An exact phrase in quotes is checked against the titles themselves up to 150 candidates. Above that, words are compared by their first five letters, so other endings of the same words are found too.
- The comparison table contains only what you type, besides bibliographic data; nothing checks it.
- Followed topics are compared by search words, so a new work can be missed or be off topic. "New" means new in this dataset, not newly published. Nothing is reported until the dataset itself is updated.
- The map needs WebGL 2. Without it, research, list and library still work.
- An export holds at most 500 records. In a Markdown export of many records, links point to notes that exist only if you exported those records too.
- The map canvas is not readable by screen readers; the list view shows the same records.
- `2-hesapla.py` needs about 4 GB of free memory for 120,000 records and about 9 GB for a million. Above 200,000 records neighbours are approximate; a few percent of the nearest works are missed ([measurements](ARCHITECTURE.md)).
- Results are not guaranteed to be identical on another computer or NumPy version, although the random seed is fixed.
