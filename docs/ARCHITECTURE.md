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
| `dugum.bin` | 17 bytes per record: coordinates, topic, year, citations, field, flags, citations inside the dataset | at start |
| `baslik/*.json` | 200 records each: title, authors, institutions, OpenAlex ID, similar works, references, citing works | when a title is shown |
| `ayrinti/*.json` | excerpt, DOI, journal, volume, keywords | when a record opens or is exported |
| `dizin.*`, `adlar.*` | word and author-name dictionaries | at the first search |
| `dizin/*`, `adlar/*` | record lists of those words | the searched words only |
| `ileri/*` | words of a record | the first ten results, for related concepts |
| `yazar/*.json` | author: works, co-authors, ORCID | when an author opens |
| `kimlik/*` | OpenAlex ID → record | for saved works and links |
| `bag.bin` | two nearest neighbours, for similarity lines | when zoomed in, or with results on the map |
| `atif.bin` | pairs of citing and cited records | citation view, connection path |
| `kurum.bin` | institutions per record | institution filter, numbers |
| `komsu.bin`, `anlam.bin`, `yazarlik.bin` | neighbours, vectors, authorship | connection path |
| `doi.bin`, `eklendi.bin`, `sira.bin` | DOI hashes; day of entry; old record order (links from 0.4.0) | when needed |

File addresses carry a data stamp, so a browser never mixes a cached file with newer data. The number of files stays bounded: 2,514 now, 13,531 in the test with 1.16 million records.

The page has no dependencies and calls no third-party service. Text is inserted as text, never as HTML, and a content security policy allows only its own files.

**Level of detail.** From afar only the topic skeleton is drawn; then record-to-topic links; then similarity links. Records and links are sorted by topic, so topics outside the screen are skipped. At most 120,000 points are drawn in one frame; search results are always drawn. If lines take longer than 25 ms on a machine, they are hidden while the map moves.

## Measurements (26 December 2026)
115,583 records on an i5-12450H laptop with 16 GB RAM. One run each unless stated, local disk.

Clean install check: an empty folder, a new virtual environment and the same raw downloads gave the same records, citations and topic sizes as the main copy (made before the last data update); the title, citation and author files were byte-identical.

| What | Result |
|---|---|
| Computation | 10 min 34 s to 17 min 18 s in five runs; texts only, 2 min |
| Peak memory of the computation | 4.4 to 5.1 GB |
| Disk | page files 168 MB, public build without abstracts 133 MB (more than in 0.9.0: neighbours and references are stored with the titles) |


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
To see whether the page itself would hold, every record was copied ten times (1,155,830 records; 150,000 invented rare words added to the dictionary). This is a load test, not real data: search quality, topics and the computation were not tested at that size. Same laptop, files served from the same computer.

| | 0.9.0 | now, 115,583 records | now, 1,155,830 copies |
|---|---|---|---|
| Loaded at start | 22 MB | 2.4 MB (1.2 MB compressed) | 20.1 MB (8.6 MB compressed) |
| Page ready | – | 0.5–0.8 s | 0.7 s |
| First search in the map, results visible | – | 0.5 s | 0.4 s |
| Script memory after five searches | – | – | about 200 MB |
| Frame while moving | – | – | mostly under 30 ms, up to about 100 ms when many lines are in view |
| Files for the first connection path | 15 MB | 20 MB | **167 MB** |

Start-up still grows with the record count, by 17 bytes per record. Loading over a real, slow connection was not measured.

## Where this design stops
- **Connection path.** It needs all neighbours and vectors in the browser. At a million records that is 167 MB, too much for visitors, and `anlam.bin` (115 MB) exceeds the 25 MB file limit of some hosts. The path must then be split up or moved to a server.
- **Computation.** `2-hesapla.py` compares every record with every other, so its time grows with the square of the count. It has not been run above 120,000 records.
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
The public build is static (133 MB, 2,527 files, largest about 15 MB) and can be hosted as plain files. A server is needed only for millions of records.

Docker Compose on one VDS: `web` (static files and TLS), `api` (FastAPI, read-only database user), `db` (PostgreSQL + pgvector, not reachable from outside). Heavy computation stays on the home computer; only results are uploaded.

First estimate for about 4 million records, to be checked with a 1-million test: 4 cores, 16 GB RAM, 160 GB NVMe. Vectors 4M × 384 bytes ≈ 1.5 GB, plus index; records and text index ≈ 15 GB.

Before that: rate limits, backups, updates, log retention, and a privacy text.

## Geographic view (prepared)
`cografya/kurumlar.geojson` holds 508 institutions in Türkiye with city and coordinates (OpenAlex, CC0). MapLibre can read it directly. Still open: matching map institutions to these points by ROR instead of name, and a base map we may host ourselves.
