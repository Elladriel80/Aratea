# World pool simulation

1,000 simulated businesses (500 farms, 250 building sites, 250 campsites) share one
common pool, replayed on measured rainfall from 2004 to 2025. This is the code behind
the map on the site home page and the `/simulation` page.

No real money, no real member. The businesses are simulated. Only the rainfall is real.

## Run it

Python 3.11+ with `numpy`, `pandas` and `pytest`, plus Node 20+. From this folder:

```bash
python -m pytest test_caisse.py       # the two programs agree to the cent
python etape2_lancer.py data          # main results -> resultats_etape2.csv
python etape2_region.py data          # same mix in one region
python etape2_depart.py data          # does the starting year matter?
```

`data/candidats_evalues.csv` holds every candidate, with the years it was hit. To rebuild
it from the raw data: `etape1_campings_osm.py`, `etape1_collecte.py`, then
`etape1_entreprises.py` and `etape1_capital.py` (also need `rasterio`, `shapely` and `pyshp`). `etape3_site.py` writes
`site/src/lib/world-pool.json` and `etape3_afrique.py` tests the African threshold; both
need the monthly rainfall file produced by `etape1_collecte.py`.

The pool rule is written in `REGLE-CAISSE.md` (in French) and coded twice, separately:
`caisse.py` and `caisse.mjs`.

## What it does not prove

- The first years are fragile, because the pool starts from zero. Without a loan, aid is
  cut at least once in 34% of the tests, depending on the starting year.
- The contribution (23% of the guaranteed capital on average) is a simulation result, not
  a price on offer. It is built item by item in `prix.py`, with no fixed margin.
- No usable rain gauge was found between the Maghreb and South Africa to check the
  satellite data. The result for tropical Africa stays in doubt.
- The guaranteed amount follows the value one working person produces in each country (see
  `etape1_capital.py`). Places, split by continent and people per business are our choices,
  the same everywhere. Fees (20% of the risk) are an assumption, and
  no fraud is counted.

## Data sources and licences

| Data | Source | Licence |
|---|---|---|
| Monthly rainfall, 1981 to 2025 | CHIRPS v3.0, Climate Hazards Center, UC Santa Barbara (FAO copy) | see the CHIRPS site |
| Rainfed crop area | SPAM 2020 v2.0 Release 2, International Food Policy Research Institute (IFPRI), doi 10.7910/DVN/SWPENT (FAO copy) | Not settled, see below |
| Campsites (`tourism=camp_site`) | © OpenStreetMap contributors, read through [QLever](https://qlever.dev/osm-planet) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| Value produced per person at work, 2019 | World Bank, World Development Indicators, our calculation (`etape1_valeur_pays.py`) | CC BY 4.0 |
| Coastlines, countries, towns | Natural Earth | public domain |

The code is under Apache 2.0, like the rest of the repository. The data keep the licences
of their sources, and Apache 2.0 does not cover them. The campsite rows of
`data/*.csv` and of `site/src/lib/world-pool.json` derive from OpenStreetMap and stay
under ODbL. No campsite name or address is kept: positions are cells of about 25 km.

**SPAM 2020, open point.** No SPAM file and no crop area value is in this repository. The
farm rows of `data/*.csv` and of `site/src/lib/world-pool.json` are positions drawn at
random, with SPAM crop area as the weight. Public sources disagree on the licence:

- CC BY 4.0 on the [FAO record](https://data.fao.org/catalog/iso/3757ea29-7c21-419e-a9d0-46e0b268049e)
  and, for version 1.0, on the [CGIAR record](https://cgspace.cgiar.org/items/e3cb3635-4bb7-4b88-b90d-3d1c76364f82);
- CC BY-NC 3.0 on the [MapSPAM terms page](https://www.mapspam.info/terms/), whose citation
  example is the 2005 edition.

The dataset page on Harvard Dataverse, which should settle it, could not be opened on
28 December 2026. Until then, do not reuse the farm positions commercially. IFPRI bears no
responsibility for the analyses or interpretations presented here.

QLever query (`https://qlever.dev/api/osm-planet`, TSV, saved as `ql.tsv`):

```sparql
PREFIX osmkey: <https://www.openstreetmap.org/wiki/Key:>
PREFIX geo: <http://www.opengis.net/ont/geosparql#>
SELECT ?o ?w WHERE { ?o osmkey:tourism "camp_site" . ?o geo:hasGeometry/geo:asWKT ?w }
```
