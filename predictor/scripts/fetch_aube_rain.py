"""Pluie mensuelle de l'Aube depuis 1981 : CHIRPS et pluviomètres Météo-France.

Écrit dans ``data/truth/chirps_med/`` :

- ``aube_monthly_v3.csv`` : CHIRPS v3.0 final, moyenne non pondérée des cellules
  de 0,05° dont le centre est dans le département.
- ``aube_meteofrance_monthly.csv`` : moyenne des postes qui ont les quatre mois
  avril à juillet de chaque année depuis 1981. Seuls ces quatre mois y figurent.

Sources publiques, sans clé : data.chc.ucsb.edu ; Météo-France, données
climatologiques de base mensuelles (Licence Ouverte 2.0) ; contours des communes,
geo.api.gouv.fr. Seul le bloc utile de chaque fichier CHIRPS est lu.

Depuis ``predictor/`` : ``python scripts/fetch_aube_rain.py``
Dépendances de téléchargement : numpy, h5py, fsspec, aiohttp.
"""
from __future__ import annotations

import csv
import gzip
import io
import json
import sys
import time
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from med_index_pricing import OUT_DIR, PRODUCTS, UA  # noqa: E402

FIRST_YEAR, LAST_YEAR = 1981, 2026
WINDOW_MONTHS = (4, 5, 6, 7)
# Boîte un peu plus large que le département : sud, nord, ouest, est.
BOX = (47.8, 48.85, 3.2, 5.0)
COMMUNES = ("https://geo.api.gouv.fr/departements/10/communes"
            "?fields=nom,contour&format=geojson&geometry=contour")
METEO_FRANCE = ("https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/MENS/"
                "MENSQ_10_{period}.csv.gz")
MF_PERIODS = ("previous-1950-2024", "latest-2025-2026")


def download(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def in_ring(x: float, y: float, ring) -> bool:
    """Point dans un anneau fermé, par parité des croisements."""
    inside = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            inside = not inside
    return inside


def in_polygon(x: float, y: float, rings) -> bool:
    return in_ring(x, y, rings[0]) and not any(in_ring(x, y, hole) for hole in rings[1:])


def read_chirps(year: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Latitudes, longitudes et pluie (mois, lat, lon) de la boîte."""
    import fsspec
    import h5py

    url = PRODUCTS["v3"]["indexes"][0] + PRODUCTS["v3"]["filename"].format(year=year)
    for attempt in range(4):
        try:
            with fsspec.open(url, block_size=2**17, cache_type="readahead") as remote, \
                    h5py.File(remote) as data:
                lat, lon = data["latitude"][:], data["longitude"][:]
                rows = np.where((lat > BOX[0]) & (lat < BOX[1]))[0]
                cols = np.where((lon > BOX[2]) & (lon < BOX[3]))[0]
                rain = data["precip"][:, rows[0]:rows[-1] + 1, cols[0]:cols[-1] + 1]
                return lat[rows], lon[cols], rain
        except OSError:
            if attempt == 3:
                raise
            time.sleep(3)
    raise AssertionError("inatteignable")


def chirps_rows() -> list[tuple]:
    years = range(FIRST_YEAR, LAST_YEAR + 1)
    with ProcessPoolExecutor(6) as pool:
        grids = list(pool.map(read_chirps, years))
    lat, lon, _ = grids[0]
    polygons = [f["geometry"]["coordinates"] for f in json.loads(download(COMMUNES))["features"]]
    mask = np.array([[any(in_polygon(x, y, p) for p in polygons) for x in lon] for y in lat])
    rows = []
    for year, (_, _, rain) in zip(years, grids):
        values = rain[:, mask]
        if np.isnan(values).any() or (values < 0).any():
            raise ValueError(f"CHIRPS {year} : cellule sans donnée dans l'Aube")
        rows += [("AUBE", year, month, int(mask.sum()), f"{mean:.6f}")
                 for month, mean in enumerate(values.mean(axis=1, dtype=float), 1)]
    return rows


def meteo_france_rows() -> list[tuple]:
    stations: dict[str, dict[tuple[int, int], float]] = {}
    for period in MF_PERIODS:
        text = gzip.decompress(download(METEO_FRANCE.format(period=period))).decode("utf-8")
        for row in csv.DictReader(io.StringIO(text), delimiter=";"):
            year, month = int(row["AAAAMM"][:4]), int(row["AAAAMM"][4:])
            if year >= FIRST_YEAR and month in WINDOW_MONTHS and row["RR"].strip():
                stations.setdefault(row["NUM_POSTE"], {})[year, month] = float(row["RR"])
    keys = [(y, m) for y in range(FIRST_YEAR, LAST_YEAR + 1) for m in WINDOW_MONTHS]
    complete = [s for s in stations.values() if all(key in s for key in keys)]
    if not complete:
        raise ValueError("Météo-France : aucun poste complet")
    return [("AUBE", y, m, len(complete), f"{sum(s[y, m] for s in complete) / len(complete):.6f}")
            for y, m in keys]


def write(name: str, count: str, rows: list[tuple]) -> None:
    with (OUT_DIR / name).open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(("region", "year", "month", count, "tp_mean_mm"))
        writer.writerows(rows)
    print(f"écrit : {OUT_DIR / name}")


if __name__ == "__main__":
    write("aube_monthly_v3.csv", "n_land", chirps_rows())
    write("aube_meteofrance_monthly.csv", "n_stations", meteo_france_rows())
