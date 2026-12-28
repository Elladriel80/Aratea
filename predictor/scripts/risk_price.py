"""Prix estimé d'un risque de manque de pluie, avec le détail du calcul.

Entrées, dans ``data/truth/chirps_med/`` : ``chirps_med_monthly_v3.csv`` et
``aube_monthly_v3.csv`` (CHIRPS v3.0 final), ``aube_meteofrance_monthly.csv``.
Sortie : ``data/truth/chirps_med/RISK_PRICE.json``, lu par la page publique.
Aucun téléchargement, aucune prévision saisonnière, aucun argent réel.

Contrat étudié : on verse une somme fixe si la pluie de la saison, moyenne de la
zone, est inférieure ou égale à ``(1 - baisse) x normale``. Le seuil part d'une
baisse en % et pas d'un centile : avec un centile, la probabilité est fixée
d'avance et le prix est le même partout, donc il n'apprend rien.

Prix, pour 1 versé :

    risque    = k / N                      fréquence observée
    prudence  = q75 - k / N                q75 : quantile 75 % de Beta(k+0,5 ; N-k+0,5)
    frais     = FEES x risque
    capital   = LAMBDA x d(sigma du fonds) / d(couverture vendue)

``capital`` monte quand la zone se remplit : tous les assurés d'une zone sont
payés la même année, alors que des zones différentes se compensent en partie.
FEES reprend ``DEFAULT_EXPENSE_BPS`` de PricingEngine.sol. LAMBDA est une
hypothèse de travail, pas une valeur de marché.

L'Aube (chanvre) a une seule saison, avril à juillet. Elle s'ajoute au fonds comme
quatrième zone ; les prix des trois autres zones ne changent pas. Le même prix est
recalculé avec les pluviomètres de Météo-France, comme contrôle de CHIRPS.

Depuis ``predictor/`` : ``python scripts/risk_price.py``
"""
from __future__ import annotations

import csv
import json
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from med_index_pricing import OUT_DIR, SEASON_PARTS, SEASONS  # noqa: E402

ZONES = ("W", "C", "E")
LOCAL_ZONE, LOCAL_SEASON = "AUBE", "AMJJ"
PARTS = {**SEASON_PARTS, LOCAL_SEASON: ((0, 4), (0, 5), (0, 6), (0, 7))}
DROPS = (0.10, 0.20, 0.30)
# Premier mois de la saison déjà observé : aucun, ou un mois type.
MONTH_ONE = {"none": None, "dry": 0.20, "normal": 0.50, "wet": 0.80}
FEES = 0.20
LAMBDA = 0.25
PRUDENCE_Q = 0.75
OTHER_ZONES_FILL = 0.50
FIRST_BACKTEST_YEAR = 2001


def beta_cdf(x: float, a: float, b: float) -> float:
    """Beta incomplète régularisée, fraction continue de Lentz."""
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    if x > (a + 1.0) / (a + b + 2.0):
        return 1.0 - beta_cdf(1.0 - x, b, a)
    tiny = 1e-300
    c, d = 1.0, 1.0 - (a + b) * x / (a + 1.0)
    d = 1.0 / (d if abs(d) > tiny else tiny)
    h = d
    for m in range(1, 400):
        for num in (
            m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)),
            -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)),
        ):
            d = 1.0 + num * d
            d = 1.0 / (d if abs(d) > tiny else tiny)
            c = 1.0 + num / c
            c = c if abs(c) > tiny else tiny
            h *= c * d
        if abs(c * d - 1.0) < 1e-14:
            break
    front = math.exp(
        math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b)
        + a * math.log(x) + b * math.log1p(-x)
    )
    return front * h / a


def prudent_probability(k: int, n: int, q: float = PRUDENCE_Q) -> float:
    """Quantile q de la loi a posteriori de Jeffreys, jamais sous k/n."""
    a, b = k + 0.5, n - k + 0.5
    lo, hi = 0.0, 1.0
    for _ in range(80):
        mid = (lo + hi) / 2.0
        if beta_cdf(mid, a, b) < q:
            lo = mid
        else:
            hi = mid
    return max((lo + hi) / 2.0, k / n)


def capital_load(zone: int, sigma: float, corr: np.ndarray, fill: float,
                 others: float = OTHER_ZONES_FILL) -> float:
    """Capital à ajouter pour une couverture de plus, à écart-type égal par zone."""
    weights = np.full(len(corr), others)
    weights[zone] = fill
    variance = float(weights @ corr @ weights)
    if variance <= 0.0:
        return LAMBDA * sigma
    return LAMBDA * sigma * float(corr[zone] @ weights) / math.sqrt(variance)


def price(k: int, n: int, zone: int, corr: np.ndarray, fill: float) -> dict:
    risk = k / n
    prudent = prudent_probability(k, n)
    parts = {
        "risk": risk,
        "prudence": prudent - risk,
        "fees": FEES * risk,
        "capital": capital_load(zone, math.sqrt(prudent * (1.0 - prudent)), corr, fill),
    }
    return {**parts, "total": sum(parts.values())}


def load_months(path: Path) -> dict:
    with path.open(newline="", encoding="utf-8") as handle:
        return {
            (row["region"], int(row["year"]), int(row["month"])): float(row["tp_mean_mm"])
            for row in csv.DictReader(handle) if row["tp_mean_mm"]
        }


def season_months(months: dict, zone: str, season: str) -> tuple[list[int], np.ndarray]:
    """Années complètes et tableau (année, mois de la saison) en mm."""
    years, rows = [], []
    for year in range(1981, 2100):
        keys = [(zone, year + delta, month) for delta, month in PARTS[season]]
        if all(key in months for key in keys):
            years.append(year)
            rows.append([months[key] for key in keys])
    return years, np.asarray(rows)


def zone_correlation(series: dict, season: str, before: int | None = None,
                     zones: tuple = ZONES) -> np.ndarray:
    """Corrélation des totaux de saison ; les valeurs négatives sont mises à 0."""
    cols = []
    for zone in zones:
        years, rows = series[zone, season]
        keep = [i for i, year in enumerate(years) if before is None or year < before]
        cols.append(rows[keep].sum(axis=1))
    return np.maximum(np.corrcoef(np.asarray(cols)), 0.0)


def backtest(series: dict, zones: tuple = ZONES, seasons: tuple = SEASONS,
             sold_in: tuple | None = None) -> list[dict]:
    """Chaque année est tarifée avec les seules années précédentes.

    ``sold_in`` limite les ventes à certaines zones ; les autres restent dans le fonds.
    """
    out = []
    for drop in DROPS:
        premiums = claims = pure = 0.0
        sold = 0
        by_year: dict[int, float] = {}
        for season in seasons:
            for z, zone in enumerate(zones):
                if sold_in and zone not in sold_in:
                    continue
                years, rows = series[zone, season]
                totals = rows.sum(axis=1)
                for i, year in enumerate(years):
                    if year < FIRST_BACKTEST_YEAR:
                        continue
                    past = totals[:i]
                    threshold = (1.0 - drop) * past.mean()
                    quote = price(int((past <= threshold).sum()), i, z,
                                  zone_correlation(series, season, year, zones),
                                  OTHER_ZONES_FILL)
                    claim = float(totals[i] <= threshold)
                    premiums += quote["total"]
                    pure += quote["risk"]
                    claims += claim
                    sold += 1
                    by_year[year] = by_year.get(year, 0.0) + quote["total"] - claim
        out.append({
            "drop": drop, "contracts": sold, "claims": claims, "pure": pure,
            "premiums": premiums, "claims_to_premiums": claims / premiums,
            "losing_years": sum(1 for value in by_year.values() if value < 0),
            "years": len(by_year),
        })
    return out


def build_cell(years: list[int], rows: np.ndarray) -> dict:
    totals = rows.sum(axis=1)
    normal = float(totals.mean())
    cell = {"years": years, "mm": [round(float(v), 1) for v in totals],
            "normal": normal, "month1": {}, "cases": {}}
    rest = rows[:, 1:].sum(axis=1)
    for state, q in MONTH_ONE.items():
        first = None if q is None else float(np.quantile(rows[:, 0], q))
        cell["month1"][state] = first
        for drop in DROPS:
            threshold = (1.0 - drop) * normal
            hits = totals <= threshold if first is None else first + rest <= threshold
            k, n = int(hits.sum()), len(years)
            cell["cases"][f"{state}|{int(round(drop * 100))}"] = {
                "k": k, "n": n, "prudent": prudent_probability(k, n)}
    return cell


def build(months: dict) -> dict:
    series = {(z, s): season_months(months, z, s) for z in ZONES for s in SEASONS}
    return {
        "source": "CHIRPS v3.0 final",
        "params": {"fees": FEES, "lambda": LAMBDA, "prudence_q": PRUDENCE_Q,
                   "other_zones_fill": OTHER_ZONES_FILL},
        "zones": list(ZONES),
        "corr": {s: zone_correlation(series, s).tolist() for s in SEASONS},
        "cells": {f"{z}|{s}": build_cell(*series[z, s]) for z in ZONES for s in SEASONS},
        "backtest": backtest(series),
    }


def add_local(result: dict, months: dict, gauges: dict) -> None:
    """Ajoute l'Aube à ``result`` ; ``months`` contient aussi les trois autres zones."""
    zones = (*ZONES, LOCAL_ZONE)
    series = {(z, LOCAL_SEASON): season_months(months, z, LOCAL_SEASON) for z in zones}
    measured = {**series, (LOCAL_ZONE, LOCAL_SEASON): season_months(gauges, LOCAL_ZONE, LOCAL_SEASON)}
    key = f"{LOCAL_ZONE}|{LOCAL_SEASON}"
    result["zones"] = list(zones)
    result["corr"][LOCAL_SEASON] = zone_correlation(series, LOCAL_SEASON, zones=zones).tolist()
    result["cells"][key] = build_cell(*series[LOCAL_ZONE, LOCAL_SEASON])
    result["gauges"] = {
        "source": "Météo-France, données climatologiques de base mensuelles",
        "corr": zone_correlation(measured, LOCAL_SEASON, zones=zones).tolist(),
        "cell": build_cell(*measured[LOCAL_ZONE, LOCAL_SEASON]),
    }
    result["gauges"]["backtest"] = backtest(measured, zones, (LOCAL_SEASON,), (LOCAL_ZONE,))
    result["backtest_local"] = backtest(series, zones, (LOCAL_SEASON,), (LOCAL_ZONE,))


def main() -> None:
    months = load_months(OUT_DIR / "chirps_med_monthly_v3.csv")
    result = build(months)
    add_local(result, {**months, **load_months(OUT_DIR / "aube_monthly_v3.csv")},
              load_months(OUT_DIR / "aube_meteofrance_monthly.csv"))
    path = OUT_DIR / "RISK_PRICE.json"
    path.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n",
                    encoding="utf-8")
    print(f"écrit : {path}")


if __name__ == "__main__":
    main()
