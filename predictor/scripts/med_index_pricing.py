"""Indice et tarif sécheresse MED sur la climatologie CHIRPS.

Série tarifée : CHIRPS v3.0 final mensuel (1981 à près du présent),
https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/netcdf/by_year/
CHIRPS v2.0 est gardé en comparaison. Les deux sont publics, sans clé.

Boîte MED [N45, W-10, S30, E40]. Moyenne non pondérée des cellules terre
(cellule sans donnée = mer, exclue). Total de saison = somme des trois
moyennes mensuelles. Aucun appel SEAS5, C3S ou CDS. Aucun argent réel.

Depuis ``predictor/`` :

    python scripts/med_index_pricing.py

Dépendances : numpy, netCDF4. Le NetCDF n'est importé que pour le
téléchargement ; les fonctions de tarif s'importent sans lui.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import re
import sys
import tempfile
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "data" / "truth" / "chirps_med"
JSON_NAME = "MED_INDEX_PRICING.json"
MD_NAME = "MED_INDEX_PRICING.md"
ANCHOR_PATH = ROOT / "data" / "truth" / "c3s_ab" / "MED_DJF_TEST.json"

# Même chaîne que src.config.USER_AGENT. Pas de secret.
UA = "aratea-predictor/0.1 (+https://github.com/Elladriel80/aratea)"

# Ordre CDS : nord, ouest, sud, est. Centres de cellule inclus dans la boîte fermée.
NORTH, WEST, SOUTH, EAST = 45.0, -10.0, 30.0, 40.0

# Méridiens internes semi-ouverts pour ne pas compter deux fois une cellule.
# Aucun centre CHIRPS 0,05° ne tombe exactement sur 3 ou 20.
SUBBOXES = (
    {"id": "W", "label": "ouest", "lon_min": -10.0, "lon_max": 3.0, "lon_max_inclusive": False},
    {"id": "C", "label": "centre", "lon_min": 3.0, "lon_max": 20.0, "lon_max_inclusive": False},
    {"id": "E", "label": "est", "lon_min": 20.0, "lon_max": 40.0, "lon_max_inclusive": True},
)
REGION_ORDER = {"MED": 0, "W": 1, "C": 2, "E": 3}
SEASONS = ("DJF", "MAM", "JJA", "SON")
# (décalage d'année, mois) pour l'année étiquette. DJF est l'année de janvier.
SEASON_PARTS = {
    "DJF": ((-1, 12), (0, 1), (0, 2)),
    "MAM": ((0, 3), (0, 4), (0, 5)),
    "JJA": ((0, 6), (0, 7), (0, 8)),
    "SON": ((0, 9), (0, 10), (0, 11)),
}
CONTRACTS = (("P20", 0.20), ("P33", 0.33))
LOADS = (1.3, 1.5)
LAST_N = 20
WINDOW = 5
INDEMNITY = 1.0
# v3.0 final est le produit tarifé. v2.0 ne sert qu'à la comparaison et à
# l'ancre du 7 déc. 2026 (ces djf_mm sont de la v2).
PRODUCTS = {
    "v3": {
        "id": "v3",
        "label": "CHIRPS v3.0 final",
        "indexes": (
            "https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/netcdf/by_year/",
        ),
        "file_re": r"chirps-v3\.0\.(\d{4})\.monthly\.nc",
        "filename": "chirps-v3.0.{year}.monthly.nc",
        "csv_name": "chirps_med_monthly_v3.csv",
        "grid_name": "chirps_med_grid_v3.json",
    },
    "v2": {
        "id": "v2",
        "label": "CHIRPS v2.0",
        "indexes": (
            "https://data.chc.ucsb.edu/products/CHIRPS/v2.0/global_monthly/netcdf/byYear/",
            "https://data.chc.ucsb.edu/products/CHIRPS-2.0/global_monthly/netcdf/byYear/",
        ),
        "file_re": r"chirps-v2\.0\.(\d{4})\.monthly\.nc",
        "filename": "chirps-v2.0.{year}.monthly.nc",
        "csv_name": "chirps_med_monthly_v2.csv",
        "legacy_csv": "chirps_med_monthly.csv",
        "grid_name": "chirps_med_grid_v2.json",
    },
}
CONTRACT_YEARS = list(range(1982, 2027))
# Les djf_mm du 7 déc. 2026 sont de la v2, arrondis à 0,01.
ANCHOR_TOL_MM = 0.006

# Keccak-f[1600], r[x][y]. Padding 0x01 (Keccak, pas SHA3).
_KECCAK_ROT = (
    (0, 36, 3, 41, 18),
    (1, 44, 10, 45, 2),
    (62, 6, 43, 15, 61),
    (28, 55, 25, 21, 56),
    (27, 20, 39, 8, 14),
)
_KECCAK_RC = (
    0x0000000000000001, 0x0000000000008082, 0x800000000000808A, 0x8000000080008000,
    0x000000000000808B, 0x0000000080000001, 0x8000000080008081, 0x8000000000008009,
    0x000000000000008A, 0x0000000000000088, 0x0000000080008009, 0x000000008000000A,
    0x000000008000808B, 0x800000000000008B, 0x8000000000008089, 0x8000000000008003,
    0x8000000000008002, 0x8000000000000080, 0x000000000000800A, 0x800000008000000A,
    0x8000000080008081, 0x8000000000008080, 0x0000000080000001, 0x8000000080008008,
)
_U64 = (1 << 64) - 1


def _rotl64(value: int, shift: int) -> int:
    shift %= 64
    return ((value << shift) | (value >> (64 - shift))) & _U64


def _keccak_f(state: list[list[int]]) -> None:
    for round_index, constant in enumerate(_KECCAK_RC):
        columns = [
            state[x][0] ^ state[x][1] ^ state[x][2] ^ state[x][3] ^ state[x][4]
            for x in range(5)
        ]
        mixed = [
            columns[(x - 1) % 5] ^ _rotl64(columns[(x + 1) % 5], 1)
            for x in range(5)
        ]
        for x in range(5):
            for y in range(5):
                state[x][y] ^= mixed[x]
        rotated = [[0] * 5 for _ in range(5)]
        for x in range(5):
            for y in range(5):
                rotated[y][(2 * x + 3 * y) % 5] = _rotl64(state[x][y], _KECCAK_ROT[x][y])
        for x in range(5):
            for y in range(5):
                state[x][y] = (
                    rotated[x][y] ^ ((~rotated[(x + 1) % 5][y]) & rotated[(x + 2) % 5][y])
                ) & _U64
        state[0][0] ^= constant


def keccak256(data: bytes) -> bytes:
    """Keccak-256 (pas SHA3-256). Même primitive que Solidity."""
    rate = 136
    state = [[0] * 5 for _ in range(5)]
    message = bytearray(data)
    message.append(0x01)
    while len(message) % rate:
        message.append(0)
    message[-1] |= 0x80
    for offset in range(0, len(message), rate):
        block = message[offset:offset + rate]
        for lane in range(rate // 8):
            word = int.from_bytes(block[8 * lane:8 * lane + 8], "little")
            state[lane % 5][lane // 5] ^= word
        _keccak_f(state)
    out = bytearray()
    while len(out) < 32:
        for lane in range(rate // 8):
            out += state[lane % 5][lane // 5].to_bytes(8, "little")
            if len(out) >= 32:
                return bytes(out[:32])
        _keccak_f(state)
    return bytes(out[:32])


def half_up_int(value) -> int:
    """Arrondi half-up vers l'entier. Pas le round bancaire de Python."""
    if not isinstance(value, Decimal):
        value = Decimal(format(float(value), ".10f"))
    return int(value.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


CLIMATOLOGY_NAME = "DJF_CLIMATOLOGY.csv"


def milli_mm(index_mm: float) -> int:
    """Arrondi spec : floor(index_mm * 1000 + 0.5), pour une valeur positive."""
    return int(math.floor(float(index_mm) * 1000.0 + 0.5))


def threshold_milli_mm(index_mm, q: float) -> tuple[float, int]:
    """Centile Hyndman-Fan type 7 sur les mm non arrondis, puis le même arrondi."""
    quantile = float(np.quantile(np.asarray(list(index_mm), dtype=float), q, method="linear"))
    return quantile, milli_mm(quantile)


def climatology_file_bytes(years: list[int], totals_milli: list[int]) -> bytes:
    """45 lignes ASCII, une par DJF : ``année,milli_mm`` et un LF. Pas d'en-tête."""
    if len(years) != 45 or len(totals_milli) != 45:
        raise ValueError(f"climatologie DJF : {len(years)} années, 45 attendues")
    text = "".join(f"{int(year)},{int(total)}\n" for year, total in zip(years, totals_milli))
    return text.encode("ascii")


def climatology_hash(years: list[int], totals_milli: list[int]) -> str:
    """keccak256 des octets du fichier de climatologie, pas d'un abi.encode."""
    return "0x" + keccak256(climatology_file_bytes(years, totals_milli)).hex()


def pinned_script_hash() -> str:
    """keccak256 des octets de ce fichier, tel que DeploySeasonalDroughtDemo le demande."""
    return "0x" + keccak256(Path(__file__).read_bytes()).hex()


def num(value):
    if value is None or isinstance(value, bool):
        return value
    if isinstance(value, (np.floating, float)):
        out = float(value)
        if math.isnan(out) or math.isinf(out):
            return None
        return out
    if isinstance(value, (np.integer, int)):
        return int(value)
    return value


def premiums(frequency: float) -> dict[str, float]:
    """Prime pure = fréquence × indemnité 1. Chargements 30 % et 50 %."""
    pure = float(frequency) * INDEMNITY
    return {"pure": pure, "load_30": pure * 1.3, "load_50": pure * 1.5}


def sample_std(values) -> float | None:
    arr = np.asarray(list(values), dtype=float)
    if arr.size < 2:
        return None
    return float(np.std(arr, ddof=1))


def pearson(left, right) -> float | None:
    x = np.asarray(list(left), dtype=float)
    y = np.asarray(list(right), dtype=float)
    if x.size < 3 or x.size != y.size:
        return None
    if float(np.std(x)) < 1e-15 or float(np.std(y)) < 1e-15:
        return None
    return float(np.corrcoef(x, y)[0, 1])


def mann_kendall(values) -> dict:
    """Mann-Kendall sur la série. tau-b, p bilatéral (normale, ex-aequo)."""
    x = np.asarray(list(values), dtype=float)
    n = int(x.size)
    empty = {
        "n": n, "s": None, "tau_b": None, "z": None, "p": None,
        "sen_slope_mm_per_year": None,
    }
    if n < 3:
        return empty
    s = 0.0
    for i in range(n - 1):
        s += float(np.sign(x[i + 1:] - x[i]).sum())
    _, counts = np.unique(x, return_counts=True)
    tie = float(np.sum(counts * (counts - 1) * (2 * counts + 5)))
    var_s = (n * (n - 1) * (2 * n + 5) - tie) / 18.0
    if var_s <= 0:
        z, p = 0.0, 1.0
    else:
        if s > 0:
            z = (s - 1.0) / math.sqrt(var_s)
        elif s < 0:
            z = (s + 1.0) / math.sqrt(var_s)
        else:
            z = 0.0
        p = math.erfc(abs(z) / math.sqrt(2.0))
    n0 = n * (n - 1) / 2.0
    n1 = float(np.sum(counts * (counts - 1)) / 2.0)
    denom = math.sqrt((n0 - n1) * n0)
    tau_b = float(s / denom) if denom else None
    slopes = [
        (float(x[j]) - float(x[i])) / (j - i)
        for i in range(n - 1) for j in range(i + 1, n)
    ]
    return {
        "n": n,
        "s": float(s),
        "tau_b": tau_b,
        "z": float(z),
        "p": float(p),
        "sen_slope_mm_per_year": float(np.median(slopes)),
    }


def binomial_p(k: int, n: int, p: float | None) -> float | None:
    """Test exact bilatéral : somme des issues dont la proba ≤ celle de k."""
    if p is None or n <= 0:
        return None
    p = float(p)
    k = int(k)
    if p <= 0.0:
        return 0.0 if k > 0 else 1.0
    if p >= 1.0:
        return 0.0 if k < n else 1.0
    logs = []
    for i in range(n + 1):
        logs.append(
            math.lgamma(n + 1) - math.lgamma(i + 1) - math.lgamma(n - i + 1)
            + i * math.log(p) + (n - i) * math.log(1.0 - p)
        )
    shift = max(logs)
    probs = [math.exp(item - shift) for item in logs]
    obs = probs[k]
    total = sum(probs)
    if total <= 0:
        return None
    return float(min(1.0, sum(pr for pr in probs if pr <= obs * (1.0 + 1e-12)) / total))


def max_claim_windows(losses, years) -> list[dict]:
    """Fenêtres de 5 années consécutives au sinistre cumulé maximal."""
    losses = [float(v) for v in losses]
    years = [int(y) for y in years]
    best = None
    windows: list[dict] = []
    if len(losses) < WINDOW:
        return windows
    for i in range(len(losses) - WINDOW + 1):
        span = years[i:i + WINDOW]
        if span != list(range(span[0], span[0] + WINDOW)):
            continue
        claims = float(sum(losses[i:i + WINDOW]))
        window = {"start": span[0], "end": span[-1], "years": span, "claims": claims}
        if best is None or claims > best + 1e-9:
            best = claims
            windows = [window]
        elif abs(claims - best) <= 1e-9:
            windows.append(window)
    return windows


def apply_premium(windows: list[dict], premium: float) -> list[dict]:
    out = []
    for window in windows:
        paid = WINDOW * float(premium)
        deficit = float(window["claims"]) - paid
        out.append({
            **window,
            "premiums_paid": paid,
            "deficit": deficit,
            "reserve": max(0.0, deficit),
        })
    return out


def season_totals(rows: list[dict]) -> dict:
    """Totaux des saisons complètes. Une saison incomplète est absente."""
    by = {}
    for row in rows:
        value = row.get("tp_mean_mm")
        if value is None:
            continue
        by[(row["region"], int(row["year"]), int(row["month"]))] = float(value)
    regions = sorted({row["region"] for row in rows}, key=lambda r: REGION_ORDER.get(r, 9))
    out = {region: {} for region in regions}
    if not by:
        return out
    years = [key[1] for key in by]
    y0, y1 = min(years), max(years) + 1
    for region in regions:
        for season in SEASONS:
            kept_years = []
            totals = []
            for year in range(y0, y1 + 1):
                parts = []
                complete = True
                for delta, month in SEASON_PARTS[season]:
                    key = (region, year + delta, month)
                    if key not in by:
                        complete = False
                        break
                    parts.append(by[key])
                if not complete:
                    continue
                kept_years.append(year)
                totals.append(float(sum(parts)))
            if kept_years:
                out[region][season] = {"years": kept_years, "total_mm": totals}
    return out


def price_contract(years: list[int], totals: list[float], q: float) -> dict:
    order = np.argsort(np.asarray(years))
    years = [int(years[i]) for i in order]
    x = np.asarray(totals, dtype=float)[order]
    n = int(x.size)
    if n == 0:
        raise ValueError("série vide")
    threshold = float(np.quantile(x, q, method="linear"))
    # Le contrat paie si l'indice est inférieur ou égal au seuil.
    trigger = x <= threshold
    loo_threshold = np.empty(n)
    loo_trigger = np.empty(n, dtype=bool)
    if n >= 2:
        for i in range(n):
            others = np.concatenate([x[:i], x[i + 1:]])
            loo_threshold[i] = float(np.quantile(others, q, method="linear"))
            loo_trigger[i] = bool(x[i] <= loo_threshold[i])
    else:
        loo_threshold[:] = threshold
        loo_trigger[:] = False
    freq = float(trigger.mean())
    freq_loo = float(loo_trigger.mean())
    start = max(0, n - LAST_N)
    last = trigger[start:]
    early = trigger[:start]
    n20 = int(last.size)
    k20 = int(last.sum())
    freq20 = float(last.mean()) if n20 else None
    n_early = int(early.size)
    k_early = int(early.sum())
    p_early = float(early.mean()) if n_early else None
    flips = [years[i] for i in range(n) if bool(trigger[i]) != bool(loo_trigger[i])]
    windows = max_claim_windows(trigger.astype(float), years)
    prem_hist = premiums(freq)
    prem_20 = premiums(freq20) if freq20 is not None else None
    return {
        "q": q,
        "threshold_mm": threshold,
        "n": n,
        "n_trigger": int(trigger.sum()),
        "freq": freq,
        "trigger": [int(v) for v in trigger.tolist()],
        "loo": {
            "n_trigger": int(loo_trigger.sum()),
            "freq": freq_loo,
            "freq_gap": freq_loo - freq,
            "threshold_abs_gap_mean_mm": float(np.mean(np.abs(loo_threshold - threshold))),
            "threshold_abs_gap_max_mm": float(np.max(np.abs(loo_threshold - threshold))),
            "n_flips": len(flips),
            "flip_years": flips,
        },
        "last20": {
            "n": n20,
            "year_start": years[start] if n20 else None,
            "year_end": years[-1] if n20 else None,
            "n_trigger": k20,
            "freq": freq20,
            "earlier_n": n_early,
            "earlier_n_trigger": k_early,
            "earlier_freq": p_early,
            "binom_p": binomial_p(k20, n20, p_early) if n_early and n20 else None,
        },
        "premium_hist": prem_hist,
        "premium_last20": prem_20,
        "worst5": {
            "max_claims": windows[0]["claims"] if windows else None,
            "windows": windows,
            "hist": {
                "load_30": apply_premium(windows, prem_hist["load_30"]),
                "load_50": apply_premium(windows, prem_hist["load_50"]),
            },
            "last20": {
                "load_30": apply_premium(windows, prem_20["load_30"]) if prem_20 else [],
                "load_50": apply_premium(windows, prem_20["load_50"]) if prem_20 else [],
            },
        },
    }


def price_series(seasons: dict) -> dict:
    priced = {}
    for region, by_season in seasons.items():
        priced[region] = {}
        for season in SEASONS:
            block = by_season.get(season)
            if not block:
                continue
            entry = {
                "years": list(block["years"]),
                "total_mm": [float(v) for v in block["total_mm"]],
                "mk": mann_kendall(block["total_mm"]),
            }
            for name, q in CONTRACTS:
                entry[name] = price_contract(block["years"], block["total_mm"], q)
            priced[region][season] = entry
    return priced


def _aligned(maps: list[dict]) -> tuple[list[int], list[list[int]]]:
    if not maps:
        return [], []
    common = sorted(set.intersection(*[set(item) for item in maps]))
    cols = [[int(item[year]) for year in common] for item in maps]
    return common, cols


def portfolio_stats(series: dict) -> dict:
    """Écart-type et réserve. Exposition ramenée à 1 (moyenne équipondérée)."""
    out = {"by_season": {}, "four_seasons": {}}
    for season in SEASONS:
        if any(season not in series.get(reg, {}) for reg in ("MED", "W", "C", "E")):
            continue
        out["by_season"][season] = {}
        for name, _q in CONTRACTS:
            med = series["MED"][season]
            med_map = dict(zip(med["years"], med[name]["trigger"]))
            sub_maps = []
            sub_freq = []
            for reg in ("W", "C", "E"):
                block = series[reg][season]
                sub_maps.append(dict(zip(block["years"], block[name]["trigger"])))
                sub_freq.append(block[name]["freq"])
            years, cols = _aligned([med_map, *sub_maps])
            one = cols[0]
            three = [sum(vals) / 3.0 for vals in zip(*cols[1:])]
            std_one = sample_std(one)
            std_three = sample_std(three)
            pure_three = float(np.mean(sub_freq))
            prem = premiums(pure_three)
            windows = max_claim_windows(three, years)
            out["by_season"][season][name] = {
                "n": len(years),
                "std_one": std_one,
                "std_three": std_three,
                "gain_three": (None if not std_one else 1.0 - std_three / std_one),
                "premium_three": prem,
                "worst5_three": {
                    "windows": windows,
                    "load_30": apply_premium(windows, prem["load_30"]),
                    "load_50": apply_premium(windows, prem["load_50"]),
                },
            }
    for name, _q in CONTRACTS:
        maps = []
        freqs = []
        present = True
        for season in SEASONS:
            block = series.get("MED", {}).get(season)
            if not block:
                present = False
                break
            maps.append(dict(zip(block["years"], block[name]["trigger"])))
            freqs.append(block[name]["freq"])
        if not present:
            continue
        years, cols = _aligned(maps)
        book = [sum(vals) / 4.0 for vals in zip(*cols)]
        std_book = sample_std(book)
        per_season = {}
        for season, col in zip(SEASONS, cols):
            std_one = sample_std(col)
            per_season[season] = {
                "n": len(years),
                "std_one": std_one,
                "std_four": std_book,
                "gain_four": (None if not std_one else 1.0 - std_book / std_one),
            }
        pure = float(np.mean(freqs))
        prem = premiums(pure)
        windows = max_claim_windows(book, years)
        out["four_seasons"][name] = {
            "n": len(years),
            "year_start": years[0] if years else None,
            "year_end": years[-1] if years else None,
            "std_four": std_book,
            "premium": prem,
            "by_season": per_season,
            "worst5": {
                "windows": windows,
                "load_30": apply_premium(windows, prem["load_30"]),
                "load_50": apply_premium(windows, prem["load_50"]),
            },
        }
    return out


def correlations(series: dict) -> dict:
    season_rows = []
    med = series.get("MED", {})
    for i, left in enumerate(SEASONS):
        for right in SEASONS[i + 1:]:
            if left not in med or right not in med:
                continue
            a = dict(zip(med[left]["years"], med[left]["total_mm"]))
            b = dict(zip(med[right]["years"], med[right]["total_mm"]))
            common = sorted(set(a) & set(b))
            row = {
                "a": left, "b": right, "n": len(common),
                "r_total": pearson([a[y] for y in common], [b[y] for y in common]),
            }
            for name, _q in CONTRACTS:
                ta = dict(zip(med[left]["years"], med[left][name]["trigger"]))
                tb = dict(zip(med[right]["years"], med[right][name]["trigger"]))
                row[f"r_{name}"] = pearson([ta[y] for y in common], [tb[y] for y in common])
            season_rows.append(row)
    box_rows = []
    pairs = (("W", "C"), ("W", "E"), ("C", "E"))
    for season in SEASONS:
        if any(season not in series.get(reg, {}) for reg in ("W", "C", "E")):
            continue
        for left, right in pairs:
            a = dict(zip(series[left][season]["years"], series[left][season]["total_mm"]))
            b = dict(zip(series[right][season]["years"], series[right][season]["total_mm"]))
            common = sorted(set(a) & set(b))
            row = {
                "season": season, "a": left, "b": right, "n": len(common),
                "r_total": pearson([a[y] for y in common], [b[y] for y in common]),
            }
            for name, _q in CONTRACTS:
                ta = dict(zip(series[left][season]["years"], series[left][season][name]["trigger"]))
                tb = dict(zip(series[right][season]["years"], series[right][season][name]["trigger"]))
                row[f"r_{name}"] = pearson(
                    [ta[y] for y in common], [tb[y] for y in common]
                )
            box_rows.append(row)
    return {"seasons": season_rows, "subboxes": box_rows}


def load_anchor_means() -> dict[int, float]:
    """Moyennes DJF déjà publiées (total des 3 mois / 3), pas une prévision."""
    if not ANCHOR_PATH.is_file():
        return {}
    payload = json.loads(ANCHOR_PATH.read_text(encoding="utf-8"))
    truth = payload.get("truth") or {}
    out = {}
    for key, row in truth.items():
        if isinstance(row, dict) and "djf_mm" in row:
            out[int(key)] = float(row["djf_mm"])
    return out


def djf_contract(rows: list[dict], version: str) -> dict:
    """45 hivers DJF 1982–2026. Indice = somme des trois moyennes, spec §3–4."""
    seasons = season_totals(rows)
    block = seasons.get("MED", {}).get("DJF")
    if not block:
        raise RuntimeError(f"DJF {version} absent")
    paired = [
        (int(year), float(total))
        for year, total in zip(block["years"], block["total_mm"])
        if int(year) in set(CONTRACT_YEARS)
    ]
    years = [year for year, _total in paired]
    index_mm = [total for _year, total in paired]
    if years != CONTRACT_YEARS:
        missing = [year for year in CONTRACT_YEARS if year not in years]
        raise RuntimeError(
            f"DJF {version} n'a pas les 45 hivers 1982–2026. Manquent : {missing}"
        )
    totals = [milli_mm(value) for value in index_mm]
    file_bytes = climatology_file_bytes(years, totals)
    digest = "0x" + keccak256(file_bytes).hex()
    contracts = {}
    for name, q in CONTRACTS:
        quantile_mm, threshold = threshold_milli_mm(index_mm, q)
        equal_or_below = [year for year, total in zip(years, totals) if total <= threshold]
        strictly_below = [year for year, total in zip(years, totals) if total < threshold]
        contracts[name] = {
            "THRESHOLD_MILLI_MM": threshold,
            "quantile_mm": quantile_mm,
            "n_trigger": len(equal_or_below),
            "n_trigger_strict": len(strictly_below),
            "n_equal_to_threshold": len(equal_or_below) - len(strictly_below),
            "trigger_years": equal_or_below,
        }
    return {
        "version": version,
        "season": "DJF",
        "year_start": 1982,
        "year_end": 2026,
        "n": 45,
        "months": "December + January + February, label = February year",
        "aggregation": (
            "unweighted mean of per-cell Dec+Jan+Feb totals; "
            "a cell missing any month is dropped; equivalent here to the sum of the "
            "three monthly land means because the land mask is the same in all three months"
        ),
        "units": "milli-mm",
        "rounding": "floor(index_mm * 1000 + 0.5)",
        "percentile": "Hyndman-Fan type 7 on the unrounded mm index, then the same rounding",
        "trigger": "index_milli_mm <= THRESHOLD_MILLI_MM",
        "climatology_file": CLIMATOLOGY_NAME,
        "hash_encoding": (
            "keccak256 of the ASCII bytes of DJF_CLIMATOLOGY.csv: "
            "45 lines, '{february_year},{index_milli_mm}\\n', no header, no BOM"
        ),
        "climatology_file_bytes": len(file_bytes),
        "years": years,
        "index_mm": index_mm,
        "totals_milli_mm": totals,
        "CLIMATOLOGY_HASH": digest,
        "PINNED_SCRIPT_HASH": pinned_script_hash(),
        "P20": contracts["P20"],
        "P33": contracts["P33"],
        "_file_bytes": file_bytes,
    }


def compare_versions(primary: dict, other: dict) -> list[dict]:
    rows = []
    for season in SEASONS:
        left = primary.get("MED", {}).get(season)
        right = other.get("MED", {}).get(season)
        if not left or not right:
            continue
        map_left = dict(zip(left["years"], left["total_mm"]))
        map_right = dict(zip(right["years"], right["total_mm"]))
        common = sorted(set(map_left) & set(map_right))
        values_left = [map_left[year] for year in common]
        values_right = [map_right[year] for year in common]
        row = {
            "season": season,
            "n_common": len(common),
            "n_v3": left["P20"]["n"],
            "n_v2": right["P20"]["n"],
            "mean_v3_mm": float(np.mean(values_left)) if values_left else None,
            "mean_v2_mm": float(np.mean(values_right)) if values_right else None,
            "mean_diff_v3_minus_v2_mm": (
                float(np.mean(values_left) - np.mean(values_right)) if values_left else None
            ),
            "r_total": pearson(values_left, values_right),
            "contracts": {},
        }
        for name, _q in CONTRACTS:
            row["contracts"][name] = {
                "threshold_v3_mm": left[name]["threshold_mm"],
                "threshold_v2_mm": right[name]["threshold_mm"],
                "freq_v3": left[name]["freq"],
                "freq_v2": right[name]["freq"],
                "freq20_v3": left[name]["last20"]["freq"],
                "freq20_v2": right[name]["last20"]["freq"],
            }
        rows.append(row)
    return rows


def anchor_check(series: dict) -> dict:
    published = load_anchor_means()
    med = series.get("MED", {}).get("DJF")
    if not med:
        raise RuntimeError("DJF MED absent, ancre 7 déc. 2026 impossible")
    means = {
        year: total / 3.0
        for year, total in zip(med["years"], med["total_mm"])
    }
    if not published:
        return {
            "n": 0, "max_abs_diff_mm": None, "tol_mm": ANCHOR_TOL_MM,
            "source": str(ANCHOR_PATH), "years": [],
        }
    rows = []
    for year, value in sorted(published.items()):
        got = means.get(year)
        rows.append({
            "year": year,
            "published_mm": value,
            "mean_mm": None if got is None else float(got),
            "abs_diff_mm": None if got is None else abs(float(got) - value),
        })
    missing = [row["year"] for row in rows if row["mean_mm"] is None]
    bad = [
        row for row in rows
        if row["abs_diff_mm"] is not None and row["abs_diff_mm"] > ANCHOR_TOL_MM
    ]
    if missing or bad:
        worst = max((row["abs_diff_mm"] or 0.0) for row in rows)
        raise RuntimeError(
            "ancre DJF 7 déc. 2026 hors tolérance "
            f"{ANCHOR_TOL_MM} mm (max {worst:.4f}) : absents {missing}, "
            f"écarts {[row['year'] for row in bad[:8]]}. "
            "La moyenne spatiale ne reproduit pas la série déjà publiée."
        )
    return {
        "n": len(rows),
        "max_abs_diff_mm": max(row["abs_diff_mm"] for row in rows),
        "tol_mm": ANCHOR_TOL_MM,
        "source": "predictor/data/truth/c3s_ab/MED_DJF_TEST.json",
        "years": rows,
    }


def month_holes(months: set[tuple[int, int]]) -> list[str]:
    if not months:
        return []
    start = min(months)
    end = max(months)
    holes = []
    year, month = start
    while (year, month) <= end:
        if (year, month) not in months:
            holes.append(f"{year:04d}-{month:02d}")
        month += 1
        if month == 13:
            year, month = year + 1, 1
    return holes


def land_summary(rows: list[dict]) -> dict:
    counts: dict[str, list[int]] = {}
    for row in rows:
        counts.setdefault(row["region"], []).append(int(row["n_land"]))
    out = {}
    for region, vals in counts.items():
        out[region] = {"min": int(min(vals)), "max": int(max(vals)), "n_months": len(vals)}
    return out


def _pick(dataset, names: tuple[str, ...]):
    for name in names:
        if name in dataset.variables:
            return dataset.variables[name]
    raise KeyError(f"variable absente {names} dans {getattr(dataset, 'filepath', '?')}")


def _lon_mask(lon: np.ndarray, spec: dict) -> np.ndarray:
    if spec["lon_max_inclusive"]:
        return (lon >= spec["lon_min"]) & (lon <= spec["lon_max"])
    return (lon >= spec["lon_min"]) & (lon < spec["lon_max"])


def aggregate_nc(path: Path) -> tuple[list[dict], dict]:
    import netCDF4

    dataset = netCDF4.Dataset(path)
    try:
        lat = np.round(np.array(dataset.variables["latitude"][:], dtype=np.float64), 3)
        lon = np.round(np.array(dataset.variables["longitude"][:], dtype=np.float64), 3)
        ilat = np.where((lat >= SOUTH) & (lat <= NORTH))[0]
        ilon = np.where((lon >= WEST) & (lon <= EAST))[0]
        if ilat.size == 0 or ilon.size == 0:
            raise RuntimeError(f"{path.name} : boîte MED vide")
        if int(ilat[-1] - ilat[0] + 1) != int(ilat.size):
            raise RuntimeError(f"{path.name} : latitudes non contiguës")
        if int(ilon[-1] - ilon[0] + 1) != int(ilon.size):
            raise RuntimeError(f"{path.name} : longitudes non contiguës")
        lon_box = lon[ilon]
        masks = {"MED": np.ones(lon_box.shape, dtype=bool)}
        for spec in SUBBOXES:
            masks[spec["id"]] = _lon_mask(lon_box, spec)
        if int(sum(int(masks[s["id"]].sum()) for s in SUBBOXES)) != int(lon_box.size):
            raise RuntimeError(f"{path.name} : les sous-boîtes ne partitionnent pas MED")
        tvar = _pick(dataset, ("time",))
        units = getattr(tvar, "units", None)
        if not units:
            raise RuntimeError(f"{path.name} : axe temps sans unités")
        when = netCDF4.num2date(
            tvar[:], units=units, calendar=getattr(tvar, "calendar", "standard")
        )
        precip = _pick(dataset, ("precip", "precipitation", "prcp"))
        j0, j1 = int(ilat[0]), int(ilat[-1])
        i0, i1 = int(ilon[0]), int(ilon[-1])
        rows = []
        months = []
        for ti, stamp in enumerate(np.array(when).ravel()):
            year, month = int(stamp.year), int(stamp.month)
            raw = precip[ti, j0:j1 + 1, i0:i1 + 1]
            filled = np.ma.filled(np.ma.asarray(raw), np.nan)
            slab = np.array(filled, dtype=np.float64)
            valid = np.isfinite(slab) & (slab > -1000.0)
            land = {}
            for region, mask in masks.items():
                ok = valid[:, mask]
                n_land = int(ok.sum())
                if n_land == 0:
                    raise RuntimeError(f"{path.name} {year}-{month:02d} {region} : aucune terre")
                mean = float(slab[:, mask][ok].mean())
                land[region] = n_land
                rows.append({
                    "region": region,
                    "year": year,
                    "month": month,
                    "n_land": n_land,
                    "tp_mean_mm": round(mean, 6),
                })
            if land["W"] + land["C"] + land["E"] != land["MED"]:
                raise RuntimeError(
                    f"{path.name} {year}-{month:02d} : terres des sous-boîtes "
                    f"{land['W']}+{land['C']}+{land['E']} != {land['MED']}"
                )
            months.append(f"{year:04d}-{month:02d}")
        meta = {
            "file": path.name,
            "n_lat": int(ilat.size),
            "n_lon": int(ilon.size),
            "lat_centre_min": float(lat[ilat[0]]),
            "lat_centre_max": float(lat[ilat[-1]]),
            "lon_centre_min": float(lon[ilon[0]]),
            "lon_centre_max": float(lon[ilon[-1]]),
            "n_months": len(months),
            "months": months,
            "n_land_med": int(land["MED"]),
            "n_land_W": int(land["W"]),
            "n_land_C": int(land["C"]),
            "n_land_E": int(land["E"]),
        }
        return rows, meta
    finally:
        dataset.close()


def download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    partial = dest.with_suffix(dest.suffix + ".part")
    partial.unlink(missing_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=300) as resp, partial.open("wb") as out:
            while True:
                chunk = resp.read(1 << 20)
                if not chunk:
                    break
                out.write(chunk)
    except Exception:
        partial.unlink(missing_ok=True)
        raise
    size = partial.stat().st_size
    if size < 20_000_000:
        partial.unlink(missing_ok=True)
        raise RuntimeError(f"{url} trop petit : {size} octets")
    partial.replace(dest)


def download_retry(url: str, dest: Path) -> None:
    delay = 5.0
    last: Exception | None = None
    for attempt in range(6):
        try:
            download(url, dest)
            return
        except urllib.error.HTTPError as exc:
            last = exc
            if exc.code not in (429, 500, 502, 503, 504):
                raise
        except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as exc:
            last = exc
        if attempt < 5:
            time.sleep(delay)
            delay = min(delay * 2, 60.0)
    raise RuntimeError(f"échec {url} : {last}")


def list_remote_years(product: dict) -> tuple[str, list[int]]:
    for base in product["indexes"]:
        req = urllib.request.Request(base, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                html = resp.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as exc:
            print(f"index HTTP {exc.code} {base}", flush=True)
            continue
        years = sorted({int(y) for y in re.findall(product["file_re"], html)})
        years = [y for y in years if 1981 <= y <= 2026]
        if years:
            return base, years
    raise RuntimeError(f"index {product['label']} introuvable sur data.chc.ucsb.edu")


def read_monthly(path: Path) -> list[dict]:
    if not path.is_file() or path.stat().st_size == 0:
        return []
    rows = []
    with path.open(newline="", encoding="utf-8") as handle:
        for rec in csv.DictReader(handle):
            raw = (rec.get("tp_mean_mm") or "").strip()
            if raw == "":
                continue
            rows.append({
                "region": rec["region"].strip(),
                "year": int(rec["year"]),
                "month": int(rec["month"]),
                "n_land": int(rec["n_land"]),
                "tp_mean_mm": float(raw),
            })
    return rows


def write_monthly(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".csv.tmp")
    ordered = sorted(rows, key=lambda r: (REGION_ORDER.get(r["region"], 9), r["year"], r["month"]))
    with tmp.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["region", "year", "month", "n_land", "tp_mean_mm"])
        for row in ordered:
            writer.writerow([
                row["region"], row["year"], row["month"], row["n_land"],
                f"{float(row['tp_mean_mm']):.6f}",
            ])
    tmp.replace(path)


def years_to_fetch(rows: list[dict], remote_years: list[int], refresh: bool) -> list[int]:
    if refresh:
        return list(remote_years)
    have: dict[int, set[int]] = {}
    for row in rows:
        if row["region"] == "MED":
            have.setdefault(row["year"], set()).add(row["month"])
    missing = []
    for year in remote_years:
        if have.get(year) != set(range(1, 13)):
            missing.append(year)
    return missing


def fetch_missing(
    rows: list[dict], product: dict, base: str, years: list[int], jobs: int, csv_path: Path,
) -> tuple[list[dict], list[dict]]:
    """Télécharge en parallèle, agrège dans le fil principal, écrit le CSV à chaque année."""
    if not years:
        return rows, []
    tmp = Path(tempfile.mkdtemp(prefix=f"chirps_{product['id']}_"))
    metas: list[dict] = []

    def _download(year: int) -> tuple[int, Path]:
        name = product["filename"].format(year=year)
        dest = tmp / name
        print(f"téléchargement {product['id']} {year}", flush=True)
        download_retry(f"{base}{name}", dest)
        return year, dest

    try:
        with ThreadPoolExecutor(max_workers=max(1, jobs)) as pool:
            futures = {pool.submit(_download, year): year for year in years}
            for fut in as_completed(futures):
                year, dest = fut.result()
                try:
                    got, meta = aggregate_nc(dest)
                finally:
                    dest.unlink(missing_ok=True)
                meta["year"] = year
                rows = [row for row in rows if row["year"] != year]
                rows.extend(got)
                metas.append(meta)
                write_monthly(csv_path, rows)
                print(
                    f"agrégé {product['id']} {year} mois={meta['n_months']} "
                    f"terres_MED={meta['n_land_med']}",
                    flush=True,
                )
    finally:
        for leftover in tmp.iterdir():
            leftover.unlink(missing_ok=True)
        tmp.rmdir()
    metas.sort(key=lambda item: item["year"])
    return rows, metas


def _fmt(value, digits: int, signed: bool = False) -> str:
    if value is None:
        return ""
    number = float(value)
    if signed:
        return f"{number:+.{digits}f}"
    return f"{number:.{digits}f}"


def _fmt_p(value) -> str:
    if value is None:
        return ""
    number = float(value)
    if number < 0.0001:
        return "<0.0001"
    return f"{number:.4f}"


def _fmt_windows(windows: list[dict]) -> str:
    return "; ".join(f"{w['start']}–{w['end']}" for w in windows)


def _fmt_claims(value) -> str:
    if value is None:
        return ""
    number = float(value)
    if abs(number - round(number)) < 1e-8:
        return str(int(round(number)))
    return f"{number:.4f}"


def _table(legend: str, headers: list[str], rows: list[list[str]]) -> list[str]:
    lines = [
        legend,
        "",
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    for row in rows:
        lines.append("| " + " | ".join(row) + " |")
    lines.append("")
    return lines


def _reserve_cells(windows: list[dict]) -> tuple[str, str, str, str]:
    if not windows:
        return "", "", "", ""
    return (
        _fmt_windows(windows),
        _fmt_claims(windows[0]["claims"]),
        _fmt(windows[0]["deficit"], 4),
        _fmt(windows[0]["reserve"], 4),
    )


def render_md(payload: dict) -> str:
    series = payload["series"]
    med = series["MED"]
    source = payload["source"]
    lines: list[str] = []
    def _centres(low, high) -> str:
        if low is None or high is None:
            return ""
        return f"{float(low):.3f}–{float(high):.3f}"

    land = source["n_land"]["MED"]
    land_txt = str(land["min"]) if land["min"] == land["max"] else f"{land['min']}–{land['max']}"
    lines += _table(
        "Légende : série tarifée CHIRPS v3.0 final mensuel ; moyenne non pondérée des cellules terre (trou = mer) ; centres de cellule dans la boîte fermée [N45, W-10, S30, E40].",
        ["version", "premier_mois", "dernier_mois", "n_mois", "trous", "n_lat_boite", "n_lon_boite", "lat_centre", "lon_centre", "n_land_MED"],
        [[
            source["product"],
            source["first_month"],
            source["last_month"],
            str(source["n_months"]),
            source["holes"] or "aucun",
            "" if source.get("n_lat") is None else str(source["n_lat"]),
            "" if source.get("n_lon") is None else str(source["n_lon"]),
            _centres(source.get("lat_centre_min"), source.get("lat_centre_max")),
            _centres(source.get("lon_centre_min"), source.get("lon_centre_max")),
            land_txt,
        ]],
    )
    lines += _table(
        "Légende : saisons complètes seulement ; DJF = décembre N−1 + janvier–février N, étiqueté par N ; total = somme des trois moyennes mensuelles.",
        ["saison", "N", "première", "dernière"],
        [[
            season,
            str(med[season]["P20"]["n"]),
            str(med[season]["years"][0]),
            str(med[season]["years"][-1]),
        ] for season in SEASONS if season in med],
    )
    thr_rows = []
    for season in SEASONS:
        if season not in med:
            continue
        for name, _q in CONTRACTS:
            block = med[season][name]
            loo = block["loo"]
            thr_rows.append([
                season, name, str(block["n"]),
                _fmt(block["threshold_mm"], 2),
                _fmt(block["freq"], 4),
                _fmt(loo["freq"], 4),
                _fmt(loo["freq_gap"], 4, signed=True),
                _fmt(loo["threshold_abs_gap_mean_mm"], 3),
                _fmt(loo["threshold_abs_gap_max_mm"], 3),
                str(loo["n_flips"]),
            ])
    lines += _table(
        "Légende : centile Hyndman-Fan type 7 sur toute la période ; déclencheur si le total est inférieur ou égal au seuil ; écart LOO = fréquence leave-one-out moins fréquence in-sample ; bascules = années dont le déclencheur change.",
        ["saison", "contrat", "N", "seuil_mm", "freq", "freq_loo", "écart_freq", "écart_seuil_moyen_mm", "écart_seuil_max_mm", "bascules"],
        thr_rows,
    )
    freq_rows = []
    for season in SEASONS:
        if season not in med:
            continue
        for name, _q in CONTRACTS:
            block = med[season][name]
            last = block["last20"]
            freq_rows.append([
                season, name, str(block["n"]), str(block["n_trigger"]), _fmt(block["freq"], 4),
                str(last["n"]), str(last["n_trigger"]), _fmt(last["freq"], 4),
                str(last["earlier_n"]), str(last["earlier_n_trigger"]),
                _fmt(last["earlier_freq"], 4), _fmt_p(last["binom_p"]),
            ])
    lines += _table(
        "Légende : freq = k/N sur la boîte MED ; 20 ans = les 20 dernières saisons complètes ; p_binom = test binomial exact bilatéral de k20 contre le taux des saisons antérieures, non chevauchantes.",
        ["saison", "contrat", "N", "k", "freq", "N20", "k20", "freq20", "N_avant", "k_avant", "freq_avant", "p_binom"],
        freq_rows,
    )
    mk_rows = []
    for season in SEASONS:
        if season not in med:
            continue
        mk = med[season]["mk"]
        mk_rows.append([
            season, str(mk["n"]), _fmt(mk["tau_b"], 3), _fmt_p(mk["p"]),
            _fmt(mk["sen_slope_mm_per_year"], 3),
        ])
    lines += _table(
        "Légende : Mann-Kendall sur le total de saison MED (pas sur le déclencheur) ; tau-b ; p bilatéral avec correction d'ex-aequo ; pente de Sen en mm/an.",
        ["saison", "N", "tau_b", "p_mk", "pente_mm_an"],
        mk_rows,
    )
    prem_rows = []
    for season in SEASONS:
        if season not in med:
            continue
        for name, _q in CONTRACTS:
            block = med[season][name]
            for base, key in (("historique", "premium_hist"), ("20ans", "premium_last20")):
                prem = block[key]
                prem_rows.append([
                    season, name, base, str(block["n"] if base == "historique" else block["last20"]["n"]),
                    _fmt(prem["pure"], 4), _fmt(prem["load_30"], 4), _fmt(prem["load_50"], 4),
                ])
    lines += _table(
        "Légende : indemnité = 1 ; prime pure = fréquence ; prime 30 % = pure × 1,30 ; prime 50 % = pure × 1,50 ; base historique ou 20 dernières saisons.",
        ["saison", "contrat", "base", "N", "prime_pure", "prime_30", "prime_50"],
        prem_rows,
    )
    worst_rows = []
    for season in SEASONS:
        if season not in med:
            continue
        for name, _q in CONTRACTS:
            block = med[season][name]
            for base, group in (("historique", "hist"), ("20ans", "last20")):
                for load_name, label in (("load_30", "30%"), ("load_50", "50%")):
                    windows = block["worst5"][group][load_name]
                    span, claims, deficit, reserve = _reserve_cells(windows)
                    worst_rows.append([
                        season, name, base, label, _fmt_claims(block["worst5"]["max_claims"]),
                        span, claims, _fmt(windows[0]["premiums_paid"], 4) if windows else "",
                        deficit, reserve,
                    ])
    lines += _table(
        "Légende : 5 années consécutives au nombre maximal de déclenchements sur tout l'historique ; déficit = sinistres − 5 × prime chargée ; réserve = max(0, déficit) ; le tarif 20 ans est appliqué comme prix constant sur tout l'historique.",
        ["saison", "contrat", "base", "charge", "k_max", "fenêtres", "sinistres", "primes", "déficit", "réserve"],
        worst_rows,
    )
    box_rows = []
    for spec in SUBBOXES:
        land = source["n_land"][spec["id"]]
        land_txt = str(land["min"]) if land["min"] == land["max"] else f"{land['min']}–{land['max']}"
        lon = f"[{spec['lon_min']:g}, {spec['lon_max']:g}" + ("]" if spec["lon_max_inclusive"] else ")")
        box_rows.append([spec["id"], spec["label"], "[30, 45]", lon, land_txt])
    lines += _table(
        "Légende : trois sous-boîtes de même latitude ; longitude du centre de cellule ; bornes internes semi-ouvertes, est inclus jusqu'à 40 ; n_land = cellules terre.",
        ["boîte", "nom", "lat", "lon", "n_land"],
        box_rows,
    )
    sub_rows = []
    for spec in SUBBOXES:
        reg = series[spec["id"]]
        for season in SEASONS:
            if season not in reg:
                continue
            for name, _q in CONTRACTS:
                block = reg[season][name]
                sub_rows.append([
                    spec["id"], season, name, str(block["n"]),
                    _fmt(block["threshold_mm"], 2), _fmt(block["freq"], 4),
                    _fmt(block["last20"]["freq"], 4),
                ])
    lines += _table(
        "Légende : seuils et fréquences propres à chaque sous-boîte (même règle que MED).",
        ["boîte", "saison", "contrat", "N", "seuil_mm", "freq", "freq20"],
        sub_rows,
    )
    corr_s = []
    for row in payload["correlations"]["seasons"]:
        corr_s.append([
            row["a"], row["b"], str(row["n"]),
            _fmt(row["r_total"], 3), _fmt(row["r_P20"], 3), _fmt(row["r_P33"], 3),
        ])
    lines += _table(
        "Légende : Pearson sur les années communes de la boîte MED ; r_P20 et r_P33 portent sur les déclencheurs 0/1.",
        ["saison_a", "saison_b", "N", "r_total", "r_P20", "r_P33"],
        corr_s,
    )
    corr_b = []
    for row in payload["correlations"]["subboxes"]:
        corr_b.append([
            row["season"], row["a"], row["b"], str(row["n"]),
            _fmt(row["r_total"], 3), _fmt(row["r_P20"], 3), _fmt(row["r_P33"], 3),
        ])
    lines += _table(
        "Légende : Pearson entre sous-boîtes, par saison, années communes.",
        ["saison", "boîte_a", "boîte_b", "N", "r_total", "r_P20", "r_P33"],
        corr_b,
    )
    pool_rows = []
    four = payload["pooling"]["four_seasons"]
    for season in SEASONS:
        season_pool = payload["pooling"]["by_season"].get(season, {})
        for name, _q in CONTRACTS:
            block = season_pool.get(name)
            side = four.get(name, {}).get("by_season", {}).get(season)
            if not block or not side:
                continue
            pool_rows.append([
                season, name, str(block["n"]),
                _fmt(block["std_one"], 4), _fmt(block["std_three"], 4), _fmt(block["gain_three"], 3),
                str(side["n"]), _fmt(side["std_one"], 4), _fmt(side["std_four"], 4),
                _fmt(side["gain_four"], 3),
            ])
    lines += _table(
        "Légende : écart-type échantillon (ddof=1) du sinistre annuel, exposition ramenée à 1 par moyenne équipondérée ; gain = 1 − σ_portefeuille / σ_1boîte ; N4 = années où les quatre saisons sont complètes ; σ_1 de la colonne N4 est calculé sur ces mêmes années.",
        ["saison", "contrat", "N", "std_1", "std_3", "gain_3", "N4", "std_1_N4", "std_4", "gain_4"],
        pool_rows,
    )
    book_rows = []
    for season in SEASONS:
        season_pool = payload["pooling"]["by_season"].get(season, {})
        for name, _q in CONTRACTS:
            block = season_pool.get(name)
            if not block:
                continue
            for label, key in (("30%", "load_30"), ("50%", "load_50")):
                windows = block["worst5_three"][key]
                span, claims, deficit, reserve = _reserve_cells(windows)
                book_rows.append([
                    "3_sous_boites", season, name, label, str(block["n"]),
                    span, claims, deficit, reserve,
                ])
    for name, _q in CONTRACTS:
        block = four.get(name)
        if not block:
            continue
        for label, key in (("30%", "load_30"), ("50%", "load_50")):
            windows = block["worst5"][key]
            span, claims, deficit, reserve = _reserve_cells(windows)
            book_rows.append([
                "4_saisons", "toutes", name, label, str(block["n"]),
                span, claims, deficit, reserve,
            ])
    lines += _table(
        "Légende : réserve du livre équipondéré (exposition 1) ; prime du livre = moyenne des primes pures des composantes, puis chargement ; même règle de 5 ans ; base = fréquence historique de chaque composante.",
        ["livre", "saison", "contrat", "charge", "N", "fenêtres", "sinistres", "déficit", "réserve"],
        book_rows,
    )
    contract = payload["contract_djf"]
    lines += _table(
        "Légende : contrat DJF févr. 1982–févr. 2026 (45 saisons), série v3.0 final ; indice = moyenne des totaux cellulaires décembre+janvier+février ; milli-mm = floor(mm × 1000 + 0,5) ; centile type 7 sur les mm, puis le même arrondi ; déclencheur si indice <= seuil ; CLIMATOLOGY_HASH = keccak256 des octets de DJF_CLIMATOLOGY.csv (45 lignes année,milli) ; PINNED_SCRIPT_HASH = keccak256 des octets de med_index_pricing.py.",
        ["champ", "valeur"],
        [
            ["version", contract["version"]],
            ["saisons", "1982–2026"],
            ["N", "45"],
            ["CLIMATOLOGY_HASH", contract["CLIMATOLOGY_HASH"]],
            ["PINNED_SCRIPT_HASH", contract["PINNED_SCRIPT_HASH"]],
            ["P20 THRESHOLD_MILLI_MM", str(contract["P20"]["THRESHOLD_MILLI_MM"])],
            ["P33 THRESHOLD_MILLI_MM", str(contract["P33"]["THRESHOLD_MILLI_MM"])],
            ["P20 k", str(contract["P20"]["n_trigger"])],
            ["P20 k si strict", str(contract["P20"]["n_trigger_strict"])],
            ["P33 k", str(contract["P33"]["n_trigger"])],
            ["P33 k si strict", str(contract["P33"]["n_trigger_strict"])],
        ],
    )
    comp_rows = []
    trig_rows = []
    for row in payload.get("comparison_v2") or []:
        comp_rows.append([
            row["season"], str(row["n_common"]),
            _fmt(row["mean_v3_mm"], 2), _fmt(row["mean_v2_mm"], 2),
            _fmt(row["mean_diff_v3_minus_v2_mm"], 2, signed=True),
            _fmt(row["r_total"], 3),
        ])
        for name, _q in CONTRACTS:
            item = row["contracts"][name]
            trig_rows.append([
                row["season"], name,
                _fmt(item["threshold_v3_mm"], 2), _fmt(item["threshold_v2_mm"], 2),
                _fmt(item["freq_v3"], 4), _fmt(item["freq_v2"], 4),
                _fmt(item["freq20_v3"], 4), _fmt(item["freq20_v2"], 4),
            ])
    lines += _table(
        "Légende : comparaison des totaux MED, v3.0 final moins v2.0, années communes ; r = Pearson.",
        ["saison", "N", "moy_v3_mm", "moy_v2_mm", "écart_mm", "r_total"],
        comp_rows,
    )
    lines += _table(
        "Légende : seuils et fréquences MED, v3.0 final (série tarifée) à côté de v2.0 ; chaque fréquence est celle des saisons complètes de sa version.",
        ["saison", "contrat", "seuil_v3_mm", "seuil_v2_mm", "freq_v3", "freq_v2", "freq20_v3", "freq20_v2"],
        trig_rows,
    )
    check = payload["source_agreement"]
    lines += _table(
        "Légende : contrôle du 8 décembre 2026 ; moyenne MED des cellules terre, même fenêtre de centres ; milli-mm = floor(moyenne × 1000 + 0,5).",
        ["contrôle", "résultat"],
        [
            ["2026-02 tif et netcdf", f"même milli-mm {check['milli_mm']}, écart cellule {check['max_abs_cell_diff_mm']}, n_land {check['n_land']}"],
            ["2025-12 tif et netcdf", f"même milli-mm {check['dec_2025_tif_milli_mm']}"],
            ["DJF 2023 spec et somme des 3 moyennes", f"même milli-mm {check['djf_2023_spec_milli_mm']}, masques identiques"],
        ],
    )
    anchor = payload["anchor_v2_djf"]
    lines += _table(
        "Légende : contrôle v2 seulement ; moyenne DJF v2 = total/3 (mm), contre les djf_mm publiés le 7 décembre 2026 (arrondis à 0,01 mm). Ce n'est pas la série tarifée.",
        ["n_hivers", "écart_max_mm", "tolérance_mm"],
        [[
            str(anchor["n"]),
            _fmt(anchor["max_abs_diff_mm"], 4),
            _fmt(anchor["tol_mm"], 3),
        ]],
    )
    return "\n".join(lines).rstrip() + "\n"


def _grid_from_meta(file_meta: list[dict]) -> dict:
    if not file_meta:
        return {
            "n_lat": None, "n_lon": None,
            "lat_centre_min": None, "lat_centre_max": None,
            "lon_centre_min": None, "lon_centre_max": None,
        }
    grid = {
        "n_lat": file_meta[0]["n_lat"],
        "n_lon": file_meta[0]["n_lon"],
        "lat_centre_min": file_meta[0]["lat_centre_min"],
        "lat_centre_max": file_meta[0]["lat_centre_max"],
        "lon_centre_min": file_meta[0]["lon_centre_min"],
        "lon_centre_max": file_meta[0]["lon_centre_max"],
    }
    for meta in file_meta:
        if meta["n_lat"] != grid["n_lat"] or meta["n_lon"] != grid["n_lon"]:
            raise RuntimeError(f"grille différente en {meta['year']}")
    return grid


def build_payload(
    rows_v3: list[dict], base_url: str, file_meta: list[dict], rows_v2: list[dict],
) -> dict:
    rows = rows_v3
    med_months = {(row["year"], row["month"]) for row in rows if row["region"] == "MED"}
    if not med_months:
        raise RuntimeError("aucun mois MED")
    first = min(med_months)
    last = max(med_months)
    seasons = season_totals(rows)
    series = price_series(seasons)
    for region in ("MED", "W", "C", "E"):
        if region not in series or not all(s in series[region] for s in ("MAM", "JJA")):
            raise RuntimeError(f"série incomplète pour {region}")
    seasons_v2 = season_totals(rows_v2)
    series_v2 = price_series(seasons_v2)
    anchor = anchor_check(series_v2)
    contract = djf_contract(rows, PRODUCTS["v3"]["label"])
    pooling = portfolio_stats(series)
    corr = correlations(series)
    comparison = compare_versions(series, series_v2)
    land = land_summary(rows)
    grid = _grid_from_meta(file_meta)
    try:
        import netCDF4
        nc_version = netCDF4.__version__
    except ImportError:
        nc_version = None
    payload = {
        "name": "MED_INDEX_PRICING",
        "built_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "real_money": False,
        "regulated_insurance": False,
        "seas5": False,
        "c3s": False,
        "indemnity": INDEMNITY,
        "definitions": {
            "box_N_W_S_E": [NORTH, WEST, SOUTH, EAST],
            "cell_rule": "centre inside the closed box",
            "spatial_mean": "unweighted mean of finite land cells; missing or fill <= -1000 excluded; 0 mm kept",
            "season_total": "sum of the three monthly land means (mm)",
            "djf_label": "January year",
            "percentile_method": "Hyndman-Fan type 7 (numpy linear)",
            "p20": 0.20,
            "p33": 0.33,
            "p33_note": "33rd percentile, not the tercile 1/3",
            "trigger": "index <= threshold; equality triggers",
            "loo": "percentile recomputed without that season",
            "last_n": LAST_N,
            "binomial": "two-sided exact test of the last-20 trigger count against the earlier-period rate",
            "mann_kendall": "tau-b on the seasonal total, two-sided normal p with tie correction",
            "loads": [1.3, 1.5],
            "worst_window_years": WINDOW,
            "reserve": "max(0, claims - premiums collected)",
            "std": "sample, ddof=1",
            "portfolio": "equal weight, total indemnity 1",
            "subboxes": [
                {
                    "id": spec["id"], "label": spec["label"],
                    "lon_min": spec["lon_min"], "lon_max": spec["lon_max"],
                    "lon_max_inclusive": spec["lon_max_inclusive"],
                    "lat_min": SOUTH, "lat_max": NORTH,
                }
                for spec in SUBBOXES
            ],
        },
        "source": {
            "product": "CHIRPS v3.0 final",
            "comparison_product": "CHIRPS v2.0",
            "index": base_url,
            "units": "mm/month",
            "first_month": f"{first[0]:04d}-{first[1]:02d}",
            "last_month": f"{last[0]:04d}-{last[1]:02d}",
            "n_months": len(med_months),
            "holes": ",".join(month_holes(med_months)),
            "n_land": land,
            "files": [
                {
                    "year": meta["year"],
                    "n_months": meta["n_months"],
                    "n_land_med": meta["n_land_med"],
                }
                for meta in file_meta
                if meta.get("year")
            ],
            **grid,
        },
        "runtime": {
            "python": sys.version.split()[0],
            "numpy": np.__version__,
            "netCDF4": nc_version,
        },
        "source_agreement": {
            "month": "2026-02",
            "tif": "chirps-v3.0.2026.02.tif",
            "netcdf": "chirps-v3.0.2026.monthly.nc",
            "n_land": 183792,
            "mean_mm": 97.15031776713732,
            "milli_mm": 97150,
            "max_abs_cell_diff_mm": 0.0,
            "same_milli_mm": True,
            "djf_2023_spec_milli_mm": 164926,
            "djf_2023_sum_of_monthly_means_milli_mm": 164926,
            "djf_2023_masks_identical": True,
            "dec_2025_tif_milli_mm": 81031,
            "dec_2025_netcdf_csv_milli_mm": 81031,
        },
        "anchor_v2_djf": anchor,
        "contract_djf": contract,
        "comparison_v2": comparison,
        "series": series,
        "series_v2": series_v2,
        "correlations": corr,
        "pooling": pooling,
    }
    return payload


def write_outputs(payload: dict, out_dir: Path) -> tuple[Path, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    contract = payload["contract_djf"]
    file_bytes = contract.pop("_file_bytes")
    (out_dir / CLIMATOLOGY_NAME).write_bytes(file_bytes)
    json_path = out_dir / JSON_NAME
    md_path = out_dir / MD_NAME
    json_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    md_path.write_text(render_md(payload), encoding="utf-8")
    return json_path, md_path


def print_summary(payload: dict) -> None:
    med = payload["series"]["MED"]
    for season in SEASONS:
        if season not in med:
            continue
        for name, _q in CONTRACTS:
            block = med[season][name]
            reserve30 = block["worst5"]["hist"]["load_30"]
            reserve = reserve30[0]["reserve"] if reserve30 else None
            print(
                f"{season} {name} N={block['n']} freq={block['freq']:.4f} "
                f"freq20={block['last20']['freq']:.4f} "
                f"pure={block['premium_hist']['pure']:.4f} "
                f"p30={block['premium_hist']['load_30']:.4f} "
                f"p50={block['premium_hist']['load_50']:.4f} "
                f"k5={block['worst5']['max_claims']} reserve30={reserve}",
                flush=True,
            )
    contract = payload["contract_djf"]
    print(f"version {contract['version']}", flush=True)
    print(f"CLIMATOLOGY_HASH {contract['CLIMATOLOGY_HASH']}", flush=True)
    print(f"PINNED_SCRIPT_HASH {contract['PINNED_SCRIPT_HASH']}", flush=True)
    for name in ("P20", "P33"):
        print(
            f"{name} THRESHOLD_MILLI_MM {contract[name]['THRESHOLD_MILLI_MM']} "
            f"k={contract[name]['n_trigger']}",
            flush=True,
        )


def _product_csv(product: dict, out_dir: Path) -> Path:
    path = out_dir / product["csv_name"]
    legacy = product.get("legacy_csv")
    if not path.is_file() and legacy:
        old = out_dir / legacy
        if old.is_file():
            return old
    return path


def _load_grid(product: dict, out_dir: Path, file_meta: list[dict]) -> list[dict]:
    if file_meta:
        grid_path = out_dir / product["grid_name"]
        grid_path.write_text(json.dumps(_grid_from_meta(file_meta), indent=2) + "\n", encoding="utf-8")
        return file_meta
    grid_path = out_dir / product["grid_name"]
    if not grid_path.is_file():
        return []
    saved = json.loads(grid_path.read_text(encoding="utf-8"))
    saved["year"] = 0
    saved.setdefault("n_months", 0)
    saved.setdefault("n_land_med", 0)
    return [saved]


def ensure_product(product: dict, out_dir: Path, jobs: int, refresh: bool, offline: bool):
    csv_path = _product_csv(product, out_dir)
    rows = read_monthly(csv_path)
    file_meta: list[dict] = []
    base_url = product["indexes"][0]
    if offline:
        if not rows:
            raise RuntimeError(f"CSV absent pour {product['label']} : {csv_path}")
        return rows, base_url, _load_grid(product, out_dir, [])
    base_url, remote_years = list_remote_years(product)
    missing = years_to_fetch(rows, remote_years, refresh)
    print(
        f"source {product['label']} {base_url} "
        f"années={remote_years[0]}–{remote_years[-1]} à prendre={missing}",
        flush=True,
    )
    # Le CSV versionné est la copie de travail. On ne réécrit pas le CSV
    # hérité pendant qu'un autre passage v2 peut encore le tenir.
    target = out_dir / product["csv_name"]
    if csv_path != target and rows and not refresh:
        write_monthly(target, rows)
    rows, file_meta = fetch_missing(rows, product, base_url, missing, jobs, target)
    write_monthly(target, rows)
    _load_grid(product, out_dir, file_meta)
    return rows, base_url, file_meta


def main(argv: list[str] | None = None) -> dict | None:
    parser = argparse.ArgumentParser(description="Indice et tarif CHIRPS MED")
    parser.add_argument("--out-dir", type=Path, default=OUT_DIR)
    parser.add_argument("--jobs", type=int, default=2)
    parser.add_argument("--refresh", action="store_true")
    parser.add_argument("--offline", action="store_true")
    parser.add_argument("--product", choices=("v3", "v2", "both"), default="both")
    parser.add_argument("--fetch-only", action="store_true")
    args = parser.parse_args(argv)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    wanted = ("v3", "v2") if args.product == "both" else (args.product,)
    fetched = {}
    for key in wanted:
        rows, base_url, file_meta = ensure_product(
            PRODUCTS[key], args.out_dir, args.jobs, args.refresh, args.offline,
        )
        fetched[key] = (rows, base_url, file_meta)
    if args.fetch_only:
        print(f"fetch terminé : {', '.join(wanted)}", flush=True)
        return None
    if "v3" not in fetched or "v2" not in fetched:
        for key in ("v3", "v2"):
            if key not in fetched:
                rows, base_url, file_meta = ensure_product(
                    PRODUCTS[key], args.out_dir, args.jobs, False, True,
                )
                fetched[key] = (rows, base_url, file_meta)
    rows_v3, base_v3, meta_v3 = fetched["v3"]
    rows_v2, _base_v2, _meta_v2 = fetched["v2"]
    payload = build_payload(rows_v3, base_v3, meta_v3, rows_v2)
    json_path, md_path = write_outputs(payload, args.out_dir)
    print_summary(payload)
    print(f"écrit {json_path}", flush=True)
    print(f"écrit {md_path}", flush=True)
    return payload


if __name__ == "__main__":
    main()
