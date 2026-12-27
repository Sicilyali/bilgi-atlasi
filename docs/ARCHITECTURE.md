# Architecture

## Today: static files, no server logic

```
OpenAlex ──1-cek.py──> veri/*.json.gz ──2-hesapla.py──> web/veri/* ──ac.py──> browser (WebGL 2)
```

| File in `web/veri/` | Content | Loaded |
|---|---|---|
| `dugum.bin` | coordinates, neighbours, topic, year, citations, flags | at start |
| `baslik.json`, `ozet.json` | titles, authors, institutions; topics and regions | at start |
| `atif.bin` | pairs of citing and cited records | at start |
| `kimlik.bin` | OpenAlex IDs, for saved records and links | at start |
| `doi.bin` | 32-bit hashes of DOIs, checked against the full DOI | at the first DOI search |
| `eklendi.bin` | the day each record entered the dataset | when a followed topic is older than the data |
| `ayrinti/*.json` | excerpt, DOI, volume, keywords; 200 records per file | when a record opens |
| `anlam.bin` | word and record vectors | at first search or connection path |
| `yazar.json` | author IDs, ORCID, authorship | when a record opens |

The page has no dependencies and calls no third-party service. Text is inserted as text, never as HTML, and a content security policy allows only its own files.

**Level of detail.** From afar only the topic skeleton is drawn; then record-to-topic links; then similarity links. Records and links are sorted by topic, so topics outside the screen are skipped. If lines take longer than 25 ms on a machine, they are hidden while the map moves.

## Measurements (26 December 2026)
115,583 records on an i5-12450H laptop with 16 GB RAM. One run each unless stated, local disk.

Clean install check: an empty folder, a new virtual environment and the same raw downloads gave the same records, citations and topic sizes as the main copy (made before the last data update); the title, citation and author files were byte-identical.

| What | Result |
|---|---|
| Computation | 10 min 34 s to 17 min 18 s in five runs; texts only, 2 min |
| Peak memory of the computation | 4.4 to 5.1 GB |
| Disk | local map 114 MB, public build without abstracts 83 MB |
| Data loaded at start | 22.4 MB; about 9.5 MB if compressed |
| Extra for the first search | 15.1 MB |
| Start-up data load | about 0.5 s, from this computer |
| Browser script memory | 87–126 MB |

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

## Where this design stops
Titles and coordinates load at once, so the first load grows with the record count: roughly 185 bytes per record, or about 740 MB at 4 million. The computation compares every record with every other, so its time grows with the square of the count. The static design suits a few hundred thousand records at most. Beyond that it needs tiles, approximate neighbours and a server.

## Options for the next stage

| Option | Gives | Costs | Decision |
|---|---|---|---|
| Static files (today) | nothing to maintain, very safe | whole index sent to each visitor | keep up to about 200k |
| Static zoom tiles | small first load at any size; cacheable on a CDN | extra build step | **next, for map data** |
| PostgreSQL + full-text | filters, authors, institutions, exact search | a server to patch and back up | **yes, for search and records** |
| pgvector | similarity search inside the same database | memory for the index | **yes**; compare speed before choosing index type |
| PostGIS | distance and area queries | another extension | only when the geographic view needs more than points; GeoJSON is enough for 508 institutions |
| FastAPI | small typed API in Python, same language as the pipeline | a process to run | **yes** |
| Separate search engine | better typo tolerance | another service, more memory | not now |

WebGL stays: 115k points already work, and tiles remove the size limit.

## Server option (postponed: not built, not purchased)
The public build is static (83 MB, largest file about 15 MB) and can be hosted as plain files. A server is needed only for millions of records.

Docker Compose on one VDS: `web` (static files and TLS), `api` (FastAPI, read-only database user), `db` (PostgreSQL + pgvector, not reachable from outside). Heavy computation stays on the home computer; only results are uploaded.

First estimate for about 4 million records, to be checked with a 1-million test: 4 cores, 16 GB RAM, 160 GB NVMe. Vectors 4M × 384 bytes ≈ 1.5 GB, plus index; records and text index ≈ 15 GB.

Before that: rate limits, backups, updates, log retention, and a privacy text.

## Geographic view (prepared)
`cografya/kurumlar.geojson` holds 508 institutions in Türkiye with city and coordinates (OpenAlex, CC0). MapLibre can read it directly. Still open: matching map institutions to these points by ROR instead of name, and a base map we may host ourselves.
