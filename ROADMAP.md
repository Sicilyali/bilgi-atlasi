# Roadmap

Order: correctness first, then scale, then reach. The project is in beta.

| Feature | State |
|---|---|
| Title, topic, author and keyword search | done, also author and topic together |
| DOI and OpenAlex ID lookup | done |
| Connection path between two works | done, not yet judged by people |
| Topic clusters, related works | done |
| Co-author network | done per author; no whole-map view yet |
| Institution filter, timeline, theme, phone layout | done |
| Citation network | done, as far as OpenAlex has reference lists |
| Saved list as a file | done |
| Folders and notes for saved works | done |
| Comparison table, Excel and CSV | done |
| Followed topics | done; waits for the first dataset update |
| Wider data coverage | [sources reviewed](docs/VERI-KAYNAKLARI.md) (Turkish), nothing added yet |
| BibTeX, RIS, Markdown | done; imported into Zotero 11; Obsidian app not tested |
| Turkish and English interface | done; topic keywords stay Turkish |
| Loading only what is visible | done for titles, details, search and authors; points load at once (17 bytes per record) |
| Geographic view | data prepared, no screen yet |
| Server, millions of records | postponed |

## 1. From beta to stable (now)
- Open the Markdown export in Obsidian; try the page on a real phone and in Safari.
- Build a small query set labelled by people. An automatic known-record test exists (`test/arama.mjs`), but it does not judge relevance.

## 2. Better meaning, still local
- Compare a multilingual embedding model with the current method on the query set; adopt it only if it is better.

## 3. Larger data
- Page: ready for about a million records ([test](docs/ARCHITECTURE.md)). Computation: runs with 1.1 million synthetic records in about an hour. The connection path loads only the links it needs. Next: more records from OpenAlex.
- PostgreSQL + pgvector + FastAPI, in Docker; same page, same data format.

## 4. Geographic view
- MapLibre with our own base map: output by institution, links between cities.

## 5. Publish
- Source code: public since 0.4.0.
- Web version: planned as a page under Projects on [yunusyildirim.net](https://yunusyildirim.net). The public build is static (133 MB, no abstracts), so no server is needed.

## Later
- Millions of records from the OpenAlex snapshot, scheduled updates, other countries.
