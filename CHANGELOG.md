# Changelog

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
