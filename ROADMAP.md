# Roadmap

Order: correctness first, then scale, then reach. Anything paid or public needs the owner's approval.

| Feature | State |
|---|---|
| Title, topic, author and keyword search | done; keywords for newly downloaded records |
| Topic clusters, related works | done |
| Co-author network | done per author; no whole-map view yet |
| Institution filter, timeline, theme, phone layout | done |
| Citation network | done for downloaded reference lists |
| BibTeX, RIS, Markdown | done; Zotero and Obsidian import not yet tested in the apps |
| Turkish and English interface | done; topic keywords stay Turkish |
| Loading only what is visible | partly: details load on demand, titles and points load at once |
| Geographic view | data prepared, no screen yet |
| Server, millions of records | postponed |

## 1. Complete the 120k map (now)
- Download reference lists for the remaining older records.
- Test exports in Zotero and Obsidian.
- Build a small labelled query set and measure search quality.

## 2. Better meaning, still local
- Compare a multilingual embedding model with the current method on the query set; adopt it only if it is better.
- Saved list as a file, so it can move between browsers.

## 3. Tiles and API
- Split points and titles into zoom tiles; the first load should stay small at any size.
- PostgreSQL + pgvector + FastAPI, in Docker; same page, same data format.

## 4. Geographic view
- MapLibre with our own base map: output by institution, links between cities.

## 5. Publish
- As a page under Projects on the owner's own site, not on a separate domain. The current 110 MB build is static, so no server is needed.
- Licenses chosen: AGPL-3.0 and CC BY 4.0. Still needs approval: public repository, going live.

## Later
- Millions of records from the OpenAlex snapshot, scheduled updates, other countries.
