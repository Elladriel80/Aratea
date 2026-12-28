"""Prix du blé au fil des ans, comparé aux années sèches dans l'Aube.

Le prix du chanvre n'est publié nulle part sous forme de série. Le blé sert de
repère (Banque mondiale, US HRW, seule série mensuelle trouvée depuis 1981) :

* ``before`` et ``after`` : moyennes de janvier à mars et d'août à octobre, en $/t ;
* ``eur`` : ``after`` en €/t, au change de l'année (Banque mondiale, puis BCE pour
  l'année en cours), sans corriger l'inflation. Avant 1999, francs convertis au
  taux fixe de 6,55957 ;
* ``rouen`` : blé meunier rendu Rouen d'août à octobre, en €/t, depuis 2016
  (Commission européenne). Il sert seulement à vérifier que le repère suit la France.

Depuis ``predictor/`` : ``python scripts/crop_prices.py`` écrit
``data/prices/wheat_annual.csv`` (réseau et openpyxl nécessaires).
"""
from __future__ import annotations

import csv
import io
import json
import re
import urllib.request
from pathlib import Path

import numpy as np

CSV_PATH = Path(__file__).resolve().parent.parent / "data" / "prices" / "wheat_annual.csv"
AGRIFOOD = ("https://ec.europa.eu/agrifood/api/cereal/prices?memberStateCodes=FR"
            "&productCodes=BLTPAN&beginDate=01/01/2016&endDate=31/12/{last}")
WORLD_BANK = "https://www.worldbank.org/en/research/commodity-markets"
CHANGE = "https://api.worldbank.org/v2/country/FRA/indicator/PA.NUS.FCRF?format=json&per_page=100"
ECB = "https://data-api.ecb.europa.eu/service/data/EXR/M.USD.EUR.SP00.A?format=csvdata&startPeriod={year}-01"
FRANC = 6.55957
FIRST = 1981
PERMUTATIONS = 5000


def get(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read()


def rouen(last: int) -> dict[int, float]:
    weekly: dict[int, list[float]] = {}
    for row in json.loads(get(AGRIFOOD.format(last=last))):
        value = float(row["price"].replace("€", "").replace(",", ".") or 0)
        _, month, year = map(int, row["beginDate"].split("/"))
        if (row["marketName"] == "Rouen" and row["productName"] == "Milling wheat"
                and month in (8, 9, 10) and value > 0):
            weekly.setdefault(year, []).append(value)
    return {year: float(np.mean(values)) for year, values in weekly.items()}


def euros_per_dollar(last: int) -> dict[int, float]:
    rates = {int(r["date"]): r["value"] / (FRANC if int(r["date"]) < 1999 else 1)
             for r in json.loads(get(CHANGE))[1] if r["value"]}
    if last not in rates:
        rows = csv.DictReader(io.StringIO(get(ECB.format(year=last)).decode()))
        rates[last] = 1 / float(np.mean([float(r["OBS_VALUE"]) for r in rows]))
    return rates


def world(last: int) -> dict[int, tuple[float, float]]:
    import openpyxl

    link = re.search(r'https://[^"]*CMO-Historical-Data-Monthly\.xlsx', get(WORLD_BANK).decode())
    book = openpyxl.load_workbook(io.BytesIO(get(link.group(0))), read_only=True)
    rows = list(book["Monthly Prices"].iter_rows(values_only=True))
    column = next(row.index("Wheat, US HRW") for row in rows if "Wheat, US HRW" in row)
    month = {row[0]: row[column] for row in rows if re.fullmatch(r"\d{4}M\d\d", str(row[0]))}
    return {year: tuple(float(np.mean([month[f"{year}M{m:02d}"] for m in months]))
                        for months in ((1, 2, 3), (8, 9, 10))) for year in range(FIRST, last + 1)}


def read() -> list[dict]:
    with CSV_PATH.open(encoding="utf-8") as handle:
        return [{"year": int(r["year"])} | {k: float(r[k]) for k in ("before", "after", "eur")}
                for r in csv.DictReader(handle)]


def link(rows: list[dict], rain: dict[int, float], limit: float) -> dict:
    """Le blé monte-t-il davantage, de l'hiver à l'automne, les années sèches ?"""
    used = [row for row in rows if row["year"] in rain]
    change = np.array([row["after"] / row["before"] - 1 for row in used])
    water = np.array([rain[row["year"]] for row in used])
    dry = water <= limit
    gap = abs(change[dry].mean() - change[~dry].mean())
    rng = np.random.default_rng(0)
    shuffled = (rng.permutation(dry) for _ in range(PERMUTATIONS))
    chance = np.mean([abs(change[d].mean() - change[~d].mean()) >= gap for d in shuffled])
    return {"dry": float(change[dry].mean()), "others": float(change[~dry].mean()),
            "up": int((change[dry] > 0).sum()), "k": int(dry.sum()), "n": len(used),
            "corr": float(np.corrcoef(water, change)[0, 1]), "chance": float(chance)}


def main() -> None:
    last = 2026
    usd, rate, port = world(last), euros_per_dollar(last), rouen(last)
    CSV_PATH.parent.mkdir(parents=True, exist_ok=True)
    with CSV_PATH.open("w", encoding="utf-8", newline="") as handle:
        out = csv.writer(handle, lineterminator="\n")
        out.writerow(["year", "before", "after", "eur", "rouen"])
        for year, (before, after) in usd.items():
            out.writerow([year, f"{before:.1f}", f"{after:.1f}", f"{after * rate[year]:.1f}",
                          f"{port[year]:.1f}" if year in port else ""])
    print(f"écrit : {CSV_PATH}")


if __name__ == "__main__":
    main()
