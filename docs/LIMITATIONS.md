# Known limitations

[Türkçe özeti](BENIOKU.md#bilinen-sınırlılıklar)

## Coverage
- **It is a sample.** The map does not contain every Turkish thesis or article. A missing work or an empty search does not mean that nothing exists.
- Only records with an abstract and marked as Turkish in OpenAlex are sampled. OpenAlex detects language automatically and is sometimes wrong.
- Theses and articles are sampled in about equal numbers by design. The map cannot be used to compare how many of each exist.
- Work by Turkish institutions in other languages is not included.

## Data quality
- Titles, authors, institutions and years come from OpenAlex and may be wrong or missing. Nothing is filled in by guessing.
- Two people can be merged into one author, or one person split into several. Same-name authors are the usual case.
- All-caps titles are re-cased automatically; some Latin or English words get a wrong ı/i.
- Different works with the same title are merged as duplicates.
- The page shows retraction only when OpenAlex marks it. No record in this sample is marked, which does not prove that none was retracted.

## Citations
- Many reference lists are missing or incomplete in OpenAlex, especially for theses. Having no citation link does not mean that a work was not cited.
- A link is drawn only when both works are on the map. Citation counts in lists are OpenAlex totals and are therefore larger.

## Similarity and layout
- Similarity comes from shared words, not from understanding. It says nothing about quality, agreement or influence, and it is not a plagiarism check.
- Topics are automatic clusters. Region names are written by hand and simplify what is inside.
- The field of a record comes from its OpenAlex topic. Business, economics and psychology are counted under social sciences.
- The distance between islands has no meaning, and a flat map always distorts some neighbours.
- No formal evaluation of search or clusters has been done.

## Software
- The first load is about 21 MB, and the first search adds about 15 MB. This design suits a few hundred thousand records at most.
- WebGL 2 is required. Tested in a Chromium-based browser on Windows, at desktop and phone size. Not tested on a real phone, in Firefox or in Safari.
- Export files were checked for structure, but not imported into Zotero or Obsidian.
- The map canvas is not readable by screen readers; the list view shows the same records.
- `2-hesapla.py` needs about 5 GB of free memory for 120,000 records.
- Results are not guaranteed to be identical on another computer or NumPy version, although the random seed is fixed.
