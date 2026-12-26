# Third-party material

Nothing in this file is covered by the project's own AGPL-3.0 or CC BY 4.0 licenses.

## Data
| Source | Terms | In this repository? | Use |
|---|---|---|---|
| [OpenAlex](https://openalex.org) metadata: titles, authors, institutions, topics, reference lists | CC0 1.0 | no, downloaded by `1-cek.py` | the map |
| OpenAlex institution records, `cografya/kurumlar.geojson` | CC0 1.0 | yes | future geographic view; OpenAlex locates institutions by [GeoNames](https://www.geonames.org) city, credited here (CC BY 4.0) |
| Abstracts, delivered through OpenAlex | copyright may belong to authors or publishers | **no** | the local page shows at most 280 characters, with a link |
| Full texts | belong to their owners | **no** | never downloaded |
| DergiPark, YÖK Tez | no permission found for bulk harvesting | **no** | outgoing links only |

The public web build (`4-web-surumu.py`, output `yayin/`) contains **no abstracts**; every record links to its source instead. Do not host the local `web/` folder: its data includes the excerpts.

## Images
| File | Origin | Terms |
|---|---|---|
| `web/zemin.webp` | made with ChatGPT for this project, then cropped and blurred here | AI-generated; no license claim is made. Replace it if you need a clearly licensed image |
| `web/logo.svg` | drawn as code for this project | AGPL-3.0, listed here only for clarity |
| `docs/img/*.webp` | screenshots of this page | CC BY 4.0, except the background image and the publication data visible in them |

No stock photos, icon sets, map tiles or font files are included. Icons are drawn in `web/index.html`. The page uses fonts already installed on the visitor's device.

## Software
| Dependency | Used for | License | Compatible with AGPL-3.0 | Distributed here? |
|---|---|---|---|---|
| Python 3.11+ standard library | all scripts | PSF-2.0 | yes | no |
| NumPy 2.x (2.4.6 checked) | `2-hesapla.py`, `adalar.py` | BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0 | yes | no, installed with pip |
| OpenBLAS and LAPACK, inside NumPy wheels | same | BSD-3-Clause variants | yes | no |
| GCC runtime library, inside NumPy wheels | same | GPL-3.0-or-later with GCC runtime exception | yes | no |

The web page has **no** JavaScript or CSS dependency and loads nothing from other servers.

Checked on 26 December 2026 against the license files shipped inside the installed NumPy package.

## Names
OpenAlex, NumPy, Zotero, Obsidian, DergiPark, YÖK and ORCID are names of their owners. This project is independent of them and not endorsed by them.
