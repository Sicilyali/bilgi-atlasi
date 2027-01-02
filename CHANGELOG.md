# Changelog

## 0.10.5 beta (2027-01-02)
- **Faster searches on a slow connection:** a search downloads a third or less of what it did, because the word lists now come in 16 KB files instead of 128 KB files. On a simulated slow connection the first search took 2.4 s instead of 4.9 s. Results and scores are identical. [Details](docs/ARCHITECTURE.md).
- The page has about 600 more small files (3,400 in all). Run `parca.py` once (the map is not computed again), then replace all page files together.

## 0.10.4 beta (2027-01-02)
- **Smaller start:** 1.2 MB instead of 2.4 MB (0.6 MB instead of 1.2 MB compressed). Over a simulated slow connection the page was ready in 2.6 s instead of 4.2 s. The map, years, topics and citations are the same; points move by less than half a pixel at the deepest zoom. [Details](docs/ARCHITECTURE.md).
- Run `parca.py` once (the map is not computed again), then replace all page files together.
- New test: `node test/dugum.mjs` compares what the page reads with the computed data.

## 0.10.3 beta (2027-01-02)
Shorter waits on a slow connection. No new features and no new data files: coming from 0.10.2, replace all page files together and run nothing. [Measurements](docs/ARCHITECTURE.md).
- **Connection path:** the search asks for more useful pieces at once: 6 rounds of requests instead of 23 (median), with the same paths and the same amount of data. The path appears first; its shared words follow.
- **First search:** the search dictionaries (0.6 MB) load quietly once the research screen is ready, unless the browser asks to save data.
- A search sent while the page is still loading is no longer lost; it starts when the data is there.
- Lists load titles only for the rows near the screen.
- While loading, the page shows the right section, its texts and the progress. On phones the loading message no longer covers the buttons.
- `.env.example` no longer says that a `.env` file is read.

## 0.10.2 beta (2027-01-02)
- **Lighter connection path:** the first path loads about 2.5 MB of links instead of 20 MB. Paths are as good as before: still the cheapest one, and the same chain in 243 of 250 test pairs. The page files take 15 MB less disk space. [Measurements](docs/ARCHITECTURE.md).
- Run `parca.py` once (the map is not computed again), then replace all page files together.

## 0.10.1 beta (2026-12-28)
Prepares the computation for much larger data. The page, the data and the current map do not change; nothing has to be replaced or recomputed.
- **Approximate neighbours above 200,000 records:** the time no longer grows with the square of the count. 1.1 million synthetic records took 63 minutes on the author's laptop. On the real data the approximate search finds 98.5 % of the exact neighbours: [details](docs/ARCHITECTURE.md).
- **Less memory:** 3.5 GB instead of more than 5 GB for the current data.
- An interrupted computation no longer leaves a half-written map: the old one stays until the new one is complete.
- Topic names no longer depend on chance when two words score the same.

## 0.10.0 beta (2026-12-28)
Prepares the page for much larger data. No new features. Run `parca.py` once (the map is not computed again), then replace all page files together.
- **Smaller start:** 2.4 MB instead of 22 MB. Titles, search index, authors and links now load in pieces, when they are needed.
- **Tested with a million records:** with ten copies of every record (1,155,830) the page opens in 0.7 s and searches take 0.15 to 0.4 s on the author's laptop. The computation and the first connection path (167 MB) are not ready for that size: [details](docs/ARCHITECTURE.md).
- Search ranks as before with one change: words that stand together in a title now get their bonus with other endings too ("kentsel dönüşüm" / "kentsel dönüşümün"). Scores are identical for 240 of 262 test queries. On the tuning queries, relevant results in the first ten went from 0.888 to 0.879; cited works found 0.123 → 0.122.
- Number of points and lines per frame is capped, so moving the map stays smooth with more records.
- If a piece cannot be loaded, the page says so and tries again on the next click.

## 0.9.0 beta (2026-12-27)
- **Comparison table** in the library: put saved works side by side with method, research field, findings and your note. These cells start empty and only you fill them in; the app does not guess. The field from the OpenAlex classification is shown separately, with its source.
- The table can be downloaded as **Excel** (.xlsx) and **CSV**. In CSV, a cell that starts with `=`, `+`, `-` or `@` gets a leading apostrophe so that it cannot run as a formula; Excel files keep the text as it is.
- **Follow a topic:** after a dataset update, the research screen lists works on that topic added since you last looked. No account and no e-mail: the topic and a date stay in the browser. The dataset has not been updated since this was added; it was tested with simulated dates.
- The list file (version 4) also holds the table and the followed topics. Older files still load.
- New data file `web/veri/eklendi.bin`: the day each record entered the dataset. For existing data run `defter.py` once; the map does not have to be computed again. Replace all page files together.
- [Report on data sources](docs/VERI-KAYNAKLARI.md) (Turkish): access, terms, redistribution and quality of OpenAlex, Crossref, DOAJ, DergiPark, the YÖK thesis centre and university archives.

## 0.8.1 beta (2026-12-27)
No new features; search, titles and navigation made more reliable. Run `2-hesapla.py metin` once, then replace all page files together.
- **Topic words that are also surnames:** a search for "göç", "toprak" or "deniz" began with unrelated works by people with that surname. The topic now comes first; the authors follow at the end of the list. For words that are mostly surnames (Kaya, Yılmaz) authors still come first.
- **Two people are no longer one author:** "Mehmet Kaplan" also returned joint works of a Mehmet and a Kaplan with the same score as Mehmet Kaplan's own.
- **Apostrophes:** the ending in "Atatürk'ün" was searched as a word of its own, and "Kur'an" found works on exchange rates (kur). Endings are now dropped, and Kur'an, Kuran and Kur’ân find the same works.
- **Single letters count:** e-ticaret, e-devlet, Z kuşağı, D vitamini / vitamin D, hepatit B, tip 2. Before, the letter was ignored, so "e-devlet" listed works on the state.
- Words that say nothing about the topic ("hakkında", "yılında", "istiyorum") no longer weaken a question, and a year narrows it less.
- General search quality did not change on the tuning queries (relevant results in the first ten 0.894 → 0.888; cited works found 0.118 → 0.123). The gains are in the kinds of query listed here, which those sets hardly contain; they were checked by hand and with unit tests, not measured on new queries.
- **Back button:** Back and Forward now move between searches, open cards and sections. Before, Back left the page. Moving the map is not a step.
- **Titles:** 192 titles repaired where letters had turned into other signs ("Kullan›lan", "Analđzđ", "Ö?retmen", "1908?1923"). A letter is restored only if the corpus has one clear candidate; 49 titles with a question mark inside a word remain.

## 0.8.0 beta (2026-12-27)
- **Research screen:** the page now opens with three entrances, *Research*, *Explore the map* and *My library*. Describe a topic in your own words; results come in six groups, and each work says why it is shown.
- **Similar to my own work:** paste a title, question or abstract. The text stays in the browser. This is not a plagiarism check.
- **Reading statuses** in the library: to read, reading, read, and a separate "to cite" mark. Older lists load unchanged; their status stays empty.
- **New search** (BM25 index, typo correction, exact phrases, concept expansion), measured against 0.7.1 with losses and limits: [report](docs/ARASTIRMA-RAPORU.md). The first search downloads 8 MB instead of 13 (compressed).
- Without WebGL 2 the map is not drawn, but everything else works.
- Run `2-hesapla.py metin` once to write the new search index.

Fixes:
- **Low screens** (a phone held sideways, or a page zoomed to 200%): the list had almost no room and the filters covered the map. The panel now scrolls as a whole and the filters take two rows.
- **Titles:** 618 corrected. Broken encoding is repaired in 22 titles ("Saðlýk" → "Sağlık") and in some abstracts and names; a footnote mark at the end (76) and a single full stop at the end (520) are removed.
- "Copy citation" no longer writes two marks after a title that ends with a question mark or a full stop.
- Accessibility: the selected record, the list panel and the main area are announced to screen readers, small controls are at least 24 pixels high, and selected buttons are outlined in high contrast mode. Not yet tried with a real screen reader.
- To get the corrected titles, run `2-hesapla.py metin`. The layout, topics and similarity do not change.

## 0.7.1 beta (2026-12-27)
No new features; fixes and speed.
- **Author names, also in exports:** "Surname, Given" (668 names) is now "Given Surname". Before, exports turned these around wrongly. Capitalised surnames ("Volkan ALKAN") are written normally.
- **Missing authors:** authors of articles whose name began with a title such as "Arş. Gör." or "Dr." were dropped. 355 records got authors back; records without any author fell from 299 to 185. Placeholders such as "Editörden" are no longer shown as authors.
- Search says "Searching" while it works and no longer freezes the page while it prepares: the longest freeze fell from about 460 to 120 ms. Long queries are about 40% faster, filters and lists about twice as fast. The first search takes slightly longer in total. Results are identical.
- A link pasted into a tab that already shows the map now opens. The address is also updated after a search without results.
- A link to a place on the map now shows the same place on a phone and on a computer. Links to a place made on a phone with an older version open somewhere else; links to a work are not affected.
- The map reloads itself, keeping the address, if the browser loses the graphics card. Before, it stayed empty.
- A download that fails is tried once more. If data files from different versions are mixed, the page says so instead of drawing nonsense.
- BibTeX: `~`, `^` and `\` are escaped correctly.
- `test/birim.mjs` tests search, DOI recognition and missing translations without map data.
- To get the corrected names, run `2-hesapla.py metin`. The layout, topics and similarity do not change.

## 0.7.0 beta (2026-12-26)
- **Folders and notes:** a saved work can be in several folders and carry a note of up to 5,000 characters. Folders can be renamed and deleted; deleting a folder keeps its works.
- The list file carries folders and notes. Loading a file only adds: if both sides have a note, both are kept. Files from 0.5.0 and later still load, and older pages read the works from new files.
- Notes are written to BibTeX (`annote`), RIS (`N1`) and Markdown exports; the Markdown file of a single work also lists its folders.
- Saved works that are not on the current map are counted instead of being hidden silently. Changes made in another tab appear at once.
- `test/liste.mjs` tests the list without map data.

## 0.6.0 beta (2026-12-26)
- **Connection path:** choose two works and see a chain between them on the map and in the card. Every step says whether it is a real citation, a shared author or computed similarity, and why. Link types can be switched off; other paths can be requested; a path has its own link and can be saved to the list.
- `test/yol.mjs` checks every step of random paths against the raw data.

## 0.5.1 beta (2026-12-26)
- Search: an author name and a topic can be typed together. Before, every word had to be in the title or every word in the author field.
- Search: a DOI or an OpenAlex ID, also as a link, opens the exact record. Needs the new file `doi.bin`: run `2-hesapla.py metin`.
- Old 0.4.0 record links open the right record while the map still uses the data of 26 December 2026; later they show a notice. Links to a record that is not on the map also show a notice.
- Test: the page and `test/arama.mjs` now use the same ranking code. The test used to ignore ties; on 250 queries per type this did not change the results. Author queries were added, and the seed can be chosen.
- **Correction:** the 73% published with 0.5.0 for mixed queries was measured on queries also used for tuning. Repeated with the public test, it is about 67 to 69%.

## 0.5.0 beta (2026-12-26)
- Better spelling: in all-caps names and titles, the letter I is read as ı or i from how the same word is usually written.
- Institution names: foreign universities keep their own name ("Üniversitesi of Oxford" is gone), and double spellings of Turkish ones are merged.
- `2-hesapla.py metin` rewrites only the texts, in about two minutes.
- Better search: common words such as "ve" are ignored and rare title words count more. `test/arama.mjs` measures it.
- Saved records and shared links use the OpenAlex ID, so they survive data updates. Old saved lists are converted; **links to a record made with 0.4.0 no longer open that record**.
- The saved list can be written to a file and loaded in another browser.
- Keyboard: opening a record moves the focus to its card, closing returns to the list; "Show more" keeps the place.
- Fixed: the topic view had the title of the similarity view; percentages in English were written the Turkish way.

## 0.4.0 beta (2026-12-26)
- First public release, marked experimental / beta. README in English and Turkish.
- Licenses: AGPL-3.0 for code, CC BY 4.0 for documentation; third-party material listed separately.
- All records now have downloaded reference fields: 47,842 citation links, up from 43,822.
- Public web build without abstracts (`4-web-surumu.py`), author details and `CITATION.cff`.
- Layout is mirrored so that the legend covers no island; the download message no longer blocks the mouse wheel.
- Known limitations, release notes, `requirements.txt`, source link in the page.
- Fixed: a first download with no allowance left stopped with an error trace; now it says what to do.
- Fixed: wrong ı/i in topic names that usually appear in capitals, such as COVID.

## 0.3.0 (2026-12-26)
- Name: Bilgi Atlası. New design with a night-blue background, own logo, and network, topic and list views.
- Eight fields, each on its own island; curved links between islands come from real similarity counts.
- From afar, only the most cited records of each topic are drawn.
- "Clear filters" button; map labels no longer run under the panels.

## 0.2.0 (2026-12-26)
- Larger sample, downloaded by year; resumable downloads.
- Real citations, separate from similarity, with their own link mode.
- Co-author network, institution filter, DOI and ORCID links.
- BibTeX, RIS and Markdown export. English interface.
- "How is it computed?" panel with source date and cleaning counts.
- Windows launcher; institution coordinates for the future geographic view.

## 0.1.0 (2026-12-25)
- First prototype: 19,303 records, WebGL graph, search, filters, saved list.
