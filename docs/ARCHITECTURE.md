# Architecture

## Today: static files, no server logic

```
OpenAlex ──1-cek.py──> veri/*.json.gz ──2-hesapla.py──> veri/tam/* ──parca.py──> web/veri/* ──ac.py──> browser (WebGL 2)
```

`2-hesapla.py` keeps its full result in `veri/tam/`. `parca.py` splits it into the files the page reads; it takes about 15 seconds and never recomputes the map.

**Record order.** Records are sorted by topic, neighbouring topics follow each other, and the most cited come first within a topic. Records that are shown together therefore share files: the first 60 results of a search are spread over 23 title files instead of 54. This order does not affect ranking; ties are broken by a scrambled number.

| File in `web/veri/` | Content | Loaded |
|---|---|---|
| `ozet.json` | topics, regions, institution names, file sizes | at start |
| `dugum.bin` | 9 bytes per record (17 before), read by `web/dugum.js`: coordinates, topic, year, citations, field, flags, citations inside the dataset | at start |
| `baslik/*.json` | 200 records each: title, authors, institutions, OpenAlex ID, similar works, references, citing works | when a title is shown |
| `ayrinti/*.json` | excerpt, DOI, journal, volume, keywords | when a record opens or is exported |
| `dizin.*`, `adlar.*` | word and author-name dictionaries | at the first search |
| `dizin/*`, `adlar/*` | record lists of those words | the searched words only |
| `ileri/*` | words of a record | the first ten results, for related concepts |
| `yazar/*.json` | author: works, co-authors, ORCID | when an author opens |
| `kimlik/*` | OpenAlex ID → record | for saved works and links |
| `bag.bin` | two nearest neighbours, for similarity lines | when zoomed in, or with results on the map |
| `atif.bin` | pairs of citing and cited records | citation view |
| `kurum.bin` | institutions per record | institution filter, numbers |
| `yol/*` | 400 records each: all links of a record, with closeness and author | connection path, only the pieces the search reaches |
| `doi.bin`, `eklendi.bin`, `sira.bin` | DOI hashes; day of entry; old record order (links from 0.4.0) | when needed |

File addresses carry a data stamp, so a browser never mixes a cached file with newer data. The number of files stays bounded: about 3,400 now; 13,531 in the page test with 1.16 million records, before `yol/` added up to 2,500.

The page has no dependencies and calls no third-party service. Text is inserted as text, never as HTML, and a content security policy allows only its own files.

**Level of detail.** From afar only the topic skeleton is drawn; then record-to-topic links; then similarity links. Records and links are sorted by topic, so topics outside the screen are skipped. At most 120,000 points are drawn in one frame; search results are always drawn. If lines take longer than 25 ms on a machine, they are hidden while the map moves.

## Measurements (26 December 2026)
115,583 records on an i5-12450H laptop with 16 GB RAM. One run each unless stated, local disk.

Clean install check: an empty folder, a new virtual environment and the same raw downloads gave the same records, citations and topic sizes as the main copy (made before the last data update); the title, citation and author files were byte-identical.

| What | Result |
|---|---|
| Computation | 10 min 34 s to 17 min 18 s in five runs; texts only, 2 min |
| Peak memory of the computation | 4.4 to 5.1 GB; 3.5 GB since 0.10.1 |
| Disk | page files 153 MB, public build without abstracts 118 MB (168 and 133 MB in 0.10; more than in 0.9.0: neighbours and references are stored with the titles) |


Frame time at 1440×900 on the integrated Intel UHD GPU, including a forced GPU wait:

| View | 0.2 design, moving | 0.3 design, one frame after zooming in |
|---|---|---|
| Whole map | 32 ms | 29 ms |
| About 2× | 69 ms | 55 ms |
| About 5–6× | 32 ms | 23 ms |
| About 11× | 7 ms | 12 ms |
| About 34–40× | 35 ms | 31 ms |

The 0.3 values are single frames, not medians. Before any level of detail, a frame at about 3× took 426 ms.

Not measured: a discrete GPU, a real phone, or loading over the internet.

## Larger data: test of 28 December 2026
To see whether the page itself would hold, every record was copied ten times (1,155,830 records; 150,000 invented rare words added to the dictionary). This is a load test, not real data: search quality, topics and the computation were not part of this test. Same laptop, files served from the same computer.

| | 0.9.0 | now, 115,583 records | now, 1,155,830 copies |
|---|---|---|---|
| Loaded at start (0.10; since halved, see the end) | 22 MB | 2.4 MB (1.2 MB compressed) | 20.1 MB (8.6 MB compressed) |
| Page ready | – | 0.5–0.8 s | 0.7 s |
| First search in the map, results visible | – | 0.5 s | 0.4 s |
| Script memory after five searches | – | – | about 200 MB |
| Frame while moving | – | – | mostly under 30 ms, up to about 100 ms when many lines are in view |
| Files for the first connection path (0.10; since reduced, see below) | 15 MB | 20 MB | 167 MB |

Start-up still grows with the record count, by 9 bytes per record (17 when this was measured). For a slow connection, see the last test below.

## Computing a larger map: test of 28 December 2026
Up to 200,000 records every record is compared with every other. Above that, `2-hesapla.py` switches to three approximations; the words `yaklasik` and `kesin` on the command line force one or the other.

1. **Neighbours** (`komsu.py`): records are grouped into cells of about 400. Each cell is compared with its nearest cells, about 20,000 records, and then with the neighbours of the neighbours found. The score is the same as in the exact search. Every run checks 1,000 records against the exact search and stores the share found as `isabet` in `ozet.json`.
2. **Meaning space**: computed from a random sample of 250,000 records, then applied to all.
3. **Topic centres**: found in the same sample; every record is then assigned to its nearest centre.

**Real data, 115,583 records.** Below the limit the new code gives the same map as 0.10.0, byte for byte, except that words with equal scores in a topic name could change places between runs (one or two of 800 topics); their order is now fixed. For the comparison, the large-data path was forced, with a sample of 50,000:

| | exact | large-data path |
|---|---|---|
| Neighbours that the exact search also finds, same vectors | 100 % | 98.5 % |
| Neighbours in the same OpenAlex subfield | 0.740 | 0.742 |
| Citing and cited work in the same topic | 0.210 | 0.214 |
| Citing and cited work in the same region | 0.535 | 0.597 |
| Citation length on the map ÷ distance of random pairs | 0.21 | 0.21 |

So the map is about as good, but it is **not the same map**: only 64 % of the eight neighbours agree, mostly because the meaning space comes from a sample, and topics and region names change. Going above 200,000 records means naming the regions again.

**Synthetic data, 1,109,000 records.** Titles and sentences of two real works from the same subfield were mixed, with two invented words per abstract. This tests speed and memory, not quality.

| Step | Time |
|---|---|
| Reading, cleaning | 11 min |
| Word counts | 5 min |
| Search index and text files | 17 min |
| Meaning space | 4 min |
| Neighbours (96.9 % of the exact ones) | 17 min |
| Topics, layout, page files | 8 min |
| **Total** | **63 min** |

Memory stayed below 9 GB except in the accuracy check, which briefly asked for 23 GB. That check was then rewritten to work in slices and measured alone at the same size (1.4 GB); the whole run was not repeated. Comparing all pairs at this size would take about ninety times as long as at 115,583 records.

## Connection path in pieces: test of 2 January 2027
The path used to need every neighbour, vector and author in the browser. Now `parca.py` stores all links of each record with their closeness, and the search starts from both ends at once (bidirectional Dijkstra), loading only the pieces it reaches. It still finds the cheapest path: `test/yol.mjs` compares every result with a plain search over the whole network.

| | before | now, 115,583 records | now, tenfold network |
|---|---|---|---|
| Link data for the first path, median | 20 MB | 2.5 MB | 14 MB (before: 167 MB) |
| One path in ten needs more than | 20 MB | 4 MB | 26 MB |
| Pieces, median | 4 files | about 140 | 487 |
| Rounds of requests, median (since reduced, see below) | 1 | 16 to 24 | 91 |

The next path reuses the pieces already loaded. In the tenfold network every record was copied ten times and the links were spread at random over the copies, so it tests size, not quality. Against the 0.10 code, 250 random pairs gave the same chain in 243 cases; in the others the cost was at most 0.1 % higher, from rounding, or lower, because the old search looked at each author only once. Files were served from the same computer.

**Fewer rounds, and a simulated slow connection.** Each round used to look only at the front of the queue, whose pieces were mostly there already. It now takes the 32 nearest missing pieces of the whole queue. On 120 random pairs this needs 6 rounds instead of 23 (median; one in ten: 9 instead of 57) with the same paths and the same amount of data. Measured in a Chromium browser against a local server with 150 ms delay per request and 4 Mbit/s; single runs, not a real connection:

| | before | after |
|---|---:|---:|
| Page ready | 3.5 s | 3.4 s |
| First search, a few seconds after the page is ready | 6.2 s | 4.8 s |
| Opening a link to one long path, until the path shows | over 20 s | 12.4 s |

**Smaller start file.** Most of it was point coordinates, stored far more precisely than a screen can show. Each point is now stored in 14 bits per axis relative to the centre of its topic; the largest shift is 0.000004 on a map two units wide. Topic numbers follow from the record order, so only the order and size of the topics are stored. `ozet.json` no longer carries the term list, which only the computation needs. Start-up data: 1.2 MB instead of 2.4 MB, compressed 0.6 MB instead of 1.2 MB. One after the other on the same simulated connection, the published 0.10.3 was ready in 4.2 s and this version in 2.6 s (one run each; the two files alone, twice each: 3.2 s and 1.7 s).

**Smaller word-list files.** Over 45 test queries a search needs 40 KB of word lists (median), but the files around them added up to 1,280 KB. With 16 KB files instead of 128 KB it is about 175 KB in the same number of requests; the limit of about 600 files per index still holds for larger data. All scores of 69 queries are identical. The four example topics of the page, one after the other on the same simulated connection, one run each:

| | 0.10.4 | 0.10.5 |
|---|---:|---:|
| First search | 4.9 s, 1.9 MB | 2.4 s, 0.5 MB |
| Next three searches | 3.0 to 3.4 s, 1.0 to 1.2 MB | 1.7 to 2.0 s, 0.4 to 0.5 MB |

Tried and dropped: landmark distances (only about 30 % fewer records to read), steering by a table of topic distances (fewer pieces, but paths typically 10 to 25 % more expensive), and stopping early (other, more expensive chains in some cases).

## Where this design stops
- **Connection path.** At a million records one path loads about 14 MB, one in ten more than 26 MB, in some ninety rounds of requests before the change below; not measured again. Usable, but slow on a mobile connection.
- **Computation.** Runs with 1.1 million synthetic records (see below), but needs about 9 GB of memory there. Real data of that size may contain far more different words than the synthetic set.
- **Topics.** There are always 800. At a million records a topic holds about 1,150 works instead of 116; whether the map needs more topics or a second level is undecided.
- Beyond roughly two million records the start-up file itself needs zoom tiles.

## Options for the next stage

| Option | Gives | Costs | Decision |
|---|---|---|---|
| Static files (today) | nothing to maintain, very safe | all points sent to each visitor | **page ready for about 1 million**; computation is not |
| Static zoom tiles | small first load at any size; cacheable on a CDN | extra build step | above about 2 million |
| PostgreSQL + full-text | filters, authors, institutions, exact search | a server to patch and back up | **yes, for search and records** |
| pgvector | similarity search inside the same database | memory for the index | **yes**; compare speed before choosing index type |
| PostGIS | distance and area queries | another extension | only when the geographic view needs more than points; GeoJSON is enough for 508 institutions |
| FastAPI | small typed API in Python, same language as the pipeline | a process to run | **yes** |
| Separate search engine | better typo tolerance | another service, more memory | not now |

WebGL stays: a million points work.

## Server option (postponed: not built, not purchased)
The public build is static (117 MB, about 3,400 files, largest 1.1 MB) and can be hosted as plain files. A server is needed only for millions of records.

Docker Compose on one VDS: `web` (static files and TLS), `api` (FastAPI, read-only database user), `db` (PostgreSQL + pgvector, not reachable from outside). Heavy computation stays on the home computer; only results are uploaded.

First estimate for about 4 million records, to be checked with a 1-million test: 4 cores, 16 GB RAM, 160 GB NVMe. Vectors 4M × 384 bytes ≈ 1.5 GB, plus index; records and text index ≈ 15 GB.

Before that: rate limits, backups, updates, log retention, and a privacy text.

## Geographic view (prepared)
`cografya/kurumlar.geojson` holds 508 institutions in Türkiye with city and coordinates (OpenAlex, CC0). MapLibre can read it directly. Still open: matching map institutions to these points by ROR instead of name, and a base map we may host ourselves.
