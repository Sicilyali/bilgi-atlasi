# Bilgi Atlası

[Türkçe kısa kılavuz](docs/BENIOKU.md)

An interactive, Obsidian-style knowledge graph of Turkish-language theses and articles.
![Map of 115,583 Turkish theses and articles, grouped into eight fields](docs/img/harita.webp)

Search a topic, see where it sits, and follow **real citations** and **text similarity** as two clearly separate kinds of link.

> Status: working local prototype. Not deployed. Interface in Turkish and English.

## What it does

- Search by topic, title or author. English queries also reach Turkish records, through keywords, for records downloaded with the current script.
- Three views: network, topics and list.
- WebGL map of precomputed coordinates, one island per field. From afar only the most cited records of each topic are drawn; the rest, with labels and links, appear as you zoom.
- Two link modes: *Similarity* (computed from text) and *Citations* (from reference lists).
- Co-author network for each author, with ORCID links where OpenAlex has them.
- Filters: field, thesis or article, institution, year range with playback.
- Saved list, kept in the browser only.
- Export to BibTeX, RIS (Zotero) and Markdown (Obsidian, with wikilinks).
- Light and dark theme, phone layout.

## Quick start

Windows: double-click `Haritayi-Ac.cmd` once the data has been built.
Otherwise see [docs/INSTALL.md](docs/INSTALL.md).

```
python -I -X utf8 1-cek.py          # download a sample from OpenAlex
python -I -X utf8 2-hesapla.py      # similarity, topics, layout (needs numpy)
python -I -X utf8 ac.py             # serve on 127.0.0.1:8793 only
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md): current design, measurements, and the path to millions of records
- [Methods](docs/METHODS.md): sampling, deduplication, clustering, limits
- [Licensing](docs/LICENSING.md): data terms and options for the code
- [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

## Data

Metadata comes from [OpenAlex](https://openalex.org) (CC0). Full texts are never stored; the page shows a short excerpt and links to the source. The sample does not cover every publication in Türkiye.

## License

Not chosen yet; until a LICENSE file is added, all rights are reserved. See [docs/LICENSING.md](docs/LICENSING.md).
