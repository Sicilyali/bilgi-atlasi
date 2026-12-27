# Changelog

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
