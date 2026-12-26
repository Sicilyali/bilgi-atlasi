# Methods

## Sample
OpenAlex records with `language:tr`, type `dissertation` or `article`, and an abstract. Each type is sampled separately, in proportion to its yearly counts (fixed seed 2026). The thesis share on the map is therefore a design choice, not the real share. OpenAlex detects language automatically and is sometimes wrong.

## Cleaning
- Duplicates: same OpenAlex ID, same DOI, or same normalised title. The first record is kept and citations to its copies are redirected to it. Different works with an identical title are merged by mistake.
- Records without a usable title or topic are dropped, as are records whose title and abstract are both English.
- All-caps titles and names are re-cased with Turkish rules. Missing values stay empty; nothing is filled in by guessing.

## Two kinds of link
| | Similarity | Citation |
|---|---|---|
| Source | words in title and abstract, OpenAlex keywords and topic | reference list in OpenAlex |
| Meaning | "talks about similar things" | "this work cites that work" |
| Drawn | top neighbours | only when both works are on the map |
| Limits | shared vocabulary can mislead | reference lists are often missing or incomplete |

Citation *counts* shown in lists are OpenAlex totals from all works, not only those on the map.

## Similarity
Words are folded to ASCII and cut to six letters (a common shortcut for Turkish suffixes), weighted by TF-IDF, and reduced to 96 dimensions with a randomised SVD (LSA). Neighbours use 0.5 × LSA cosine + 0.8 × cosine of a 1,024-column count-sketch of the words. No language model is used yet.

## Clusters and layout
Spherical k-means gives 800 topics, then 28 regions over the topic centres. Topic names are the most distinctive title words. Region names are written by hand. Topics are placed by how strongly their records link to each other (a UMAP-like optimisation), pushed apart as discs, and records are arranged around their topic. Distance inside a topic is only a rough guide.

Topics are then moved to eight islands, one per field (`adalar.py`). The field comes from the OpenAlex topic of the records. Topics keep their relative position inside an island. **Distance between islands has no meaning**; it only keeps the map readable. The curves between islands are the 420 strongest topic pairs from different fields, counted by similarity links between their records. The whole layout is mirrored, if needed, so that no island sits under the legend; mirroring does not change distances.

## Authors and institutions
Authors are matched by OpenAlex author ID, which can merge or split people. All records in the current build were downloaded on 26 December 2026 with IDs and reference fields. For theses, an advisor listed as an author is removed when marked as such, otherwise not.

## Checks still missing
See also [known limitations](LIMITATIONS.md).

No formal evaluation of search or clusters has been done. Planned: a hand-labelled Turkish query set, and cluster stability across seeds.
