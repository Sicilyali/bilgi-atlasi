# Bilgi Atlası

**English** · [Türkçe](README.tr.md)

> **Experimental / Beta.** Version 0.10.1. The map is a sample with known gaps, and its search and clusters have not been formally evaluated. Do not use it as the only source for a literature review or for measuring research output. See [known limitations](docs/LIMITATIONS.md).

An interactive knowledge graph of Turkish-language theses and articles, built from open [OpenAlex](https://openalex.org) metadata.

![Research screen: works, theses and subtopics for a topic, with the reason each is shown](docs/img/arastir-en.webp)

*Map view:*

![Map of Turkish theses and articles, grouped into eight fields](docs/img/harita-en.webp)

*Topic view:*

![The 800 topics and the links between them](docs/img/konular-en.webp)

*Connection path between two works:*

![A path of seven steps; citations, a shared author and similarity are drawn differently](docs/img/yol-en.webp)

Search a topic, see where it sits, and follow **real citations** and **text similarity** as two clearly separate kinds of link.

## What it does

- Start from a topic in your own words: the most relevant, recent and often cited works, theses, subtopics and researchers, each with the reason it is shown.
- Find works similar to your own title, question or abstract; the text never leaves your browser.
- Search by topic, title or author. English queries also reach Turkish records through OpenAlex keywords.
- Three views: network, topics and list.
- WebGL map of precomputed coordinates, one island per field. From afar only the most cited records of each topic are drawn; the rest, with labels and links, appear as you zoom.
- Two link modes: *Similarity* (computed from text) and *Citations* (from reference lists).
- Connection path between two works, with the kind of every link shown: real citation, shared author or computed similarity.
- Co-author network for each author, with ORCID links where OpenAlex has them.
- Filters: field, thesis or article, institution, year range with playback.
- Library with reading statuses, folders and notes, kept in the browser only; it can be saved to a file and loaded elsewhere.
- Comparison table for saved works (method, field, findings, note), filled in by you and downloadable as Excel or CSV.
- Follow a topic and see works added to it after a dataset update, without an account.
- Export to BibTeX, RIS (Zotero) and Markdown (Obsidian, with wikilinks).
- Light and dark theme, phone layout.

## Quick start

Needs Python 3.11+ and a browser with WebGL 2 (tested in Chromium, Firefox 162 and WebKit 27.2). The repository holds no data; the first two commands build it.

```
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt   # Linux/macOS: .venv/bin/python
python -I -X utf8 1-cek.py          # download a sample from OpenAlex
.venv/Scripts/python -I -X utf8 2-hesapla.py      # similarity, topics, layout; 10 to 17 minutes
python -I -X utf8 ac.py             # serve on 127.0.0.1:8793 only
```

On Windows you can double-click `Haritayi-Ac.cmd` instead of the last command. Details: [docs/INSTALL.md](docs/INSTALL.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md): current design, measurements, and the path to millions of records
- [Methods](docs/METHODS.md): sampling, deduplication, clustering, limits
- [Known limitations](docs/LIMITATIONS.md): read this before drawing conclusions from the map
- [Licensing](docs/LICENSING.md) · [Third-party material](THIRD_PARTY.md)
- [Public web build](docs/HOSTING.md): static files without abstracts
- [Release notes 0.10.1](docs/RELEASE-0.10.1.md)
- [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

## Data

Metadata comes from [OpenAlex](https://openalex.org) (CC0). Full texts are never stored; the local page shows a short abstract excerpt and links to the source. The public web build contains no abstracts. The sample does not cover every publication in Türkiye.

| Current build | |
|---|---|
| Records on the map | 115,583 (59,335 theses, 56,248 articles) |
| Downloaded before cleaning | 120,013 |
| Real citation links between them | 47,842 |
| Records with a reference list in OpenAlex | 79,700 |
| Data date | 26 December 2026 |

## License

Copyright (c) 2026 Yunus Yıldırım

| Part | License |
|---|---|
| Code | [AGPL-3.0](LICENSE) |
| Documentation and screenshots | [CC BY 4.0](LICENSE-docs) |
| Data, abstracts and the background image | not covered by the two above; see [THIRD_PARTY.md](THIRD_PARTY.md) |

## Author

Yunus Yıldırım

- Website: https://yunusyildirim.net
- Contact: yunus@yunusyildirim.net
- GitHub: https://github.com/Sicilyali

## Citation

Yıldırım, Yunus (2026). *Bilgi Atlası* (version 0.10.1) [Computer software, beta]. https://github.com/Sicilyali/bilgi-atlasi

```bibtex
@software{yildirim2026bilgiatlasi,
  author  = {Yıldırım, Yunus},
  title   = {{Bilgi Atlası}},
  year    = {2026},
  version = {0.10.1},
  url     = {https://github.com/Sicilyali/bilgi-atlasi}
}
```

The same record is in [CITATION.cff](CITATION.cff). Please also cite OpenAlex when you use the data: Priem, J., Piwowar, H., & Orr, R. (2022), [arXiv:2205.01833](https://doi.org/10.48550/arXiv.2205.01833).
