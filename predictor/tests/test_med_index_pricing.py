"""Cohérence de l'indice et du tarif CHIRPS MED. Hors réseau."""
from __future__ import annotations

import importlib.util
import json
import math
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "med_index_pricing.py"
JSON_PATH = ROOT / "data" / "truth" / "chirps_med" / "MED_INDEX_PRICING.json"
MD_PATH = ROOT / "data" / "truth" / "chirps_med" / "MED_INDEX_PRICING.md"


def load():
    spec = importlib.util.spec_from_file_location("med_index_pricing", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_djf_is_labeled_by_january_and_the_total_is_the_sum():
    mod = load()
    rows = [
        {"region": "MED", "year": 1981, "month": 12, "tp_mean_mm": 10.0},
        {"region": "MED", "year": 1982, "month": 1, "tp_mean_mm": 20.0},
        {"region": "MED", "year": 1982, "month": 2, "tp_mean_mm": 30.0},
        {"region": "MED", "year": 1981, "month": 1, "tp_mean_mm": 5.0},
        {"region": "MED", "year": 1982, "month": 3, "tp_mean_mm": 1.0},
    ]
    seasons = mod.season_totals(rows)
    assert seasons["MED"]["DJF"]["years"] == [1982]
    assert seasons["MED"]["DJF"]["total_mm"] == [60.0]
    assert "MAM" not in seasons["MED"]


def test_subboxes_partition_the_published_longitudes():
    mod = load()
    assert (mod.NORTH, mod.WEST, mod.SOUTH, mod.EAST) == (45.0, -10.0, 30.0, 40.0)
    bounds = [
        (spec["lon_min"], spec["lon_max"], spec["lon_max_inclusive"])
        for spec in mod.SUBBOXES
    ]
    assert bounds == [(-10.0, 3.0, False), (3.0, 20.0, False), (20.0, 40.0, True)]


def test_premium_is_frequency_times_one_and_loads_are_1_3_and_1_5():
    mod = load()
    prem = mod.premiums(0.2)
    assert prem["pure"] == pytest.approx(0.2)
    assert prem["load_30"] == pytest.approx(0.2 * 1.3)
    assert prem["load_50"] == pytest.approx(0.2 * 1.5)


def test_settlement_spec_example_rounds_to_18000_milli_mm():
    mod = load()
    quantile, threshold = mod.threshold_milli_mm([10, 20, 30, 40, 50], 0.20)
    assert quantile == pytest.approx(18.0)
    assert threshold == 18000


def test_equality_with_the_threshold_triggers():
    mod = load()
    # n=5, p=0.25: (n-1)*p = 1 exactly, so the threshold is the second value.
    priced = mod.price_contract([2000, 2001, 2002, 2003, 2004], [10, 20, 30, 40, 50], 0.25)
    assert priced["threshold_mm"] == pytest.approx(20.0)
    assert priced["trigger"] == [1, 1, 0, 0, 0]
    assert priced["n_trigger"] == 2


def test_trigger_is_at_or_below_the_percentile_and_p20_is_rarer():
    mod = load()
    values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    years = list(range(2000, 2010))
    p20 = mod.price_contract(years, values, 0.20)
    p33 = mod.price_contract(years, values, 0.33)
    assert p20["threshold_mm"] == pytest.approx(2.8)
    assert p33["threshold_mm"] == pytest.approx(3.97)
    assert p20["threshold_mm"] < p33["threshold_mm"]
    assert p20["freq"] == pytest.approx(0.2)
    assert p33["freq"] == pytest.approx(0.3)
    assert p20["freq"] < p33["freq"]
    assert p20["n_trigger"] == 2
    assert all(a <= b for a, b in zip(p20["trigger"], p33["trigger"]))
    assert 0.0 <= p20["freq"] <= 1.0
    assert p20["premium_hist"]["load_30"] == pytest.approx(p20["premium_hist"]["pure"] * 1.3)
    assert p20["premium_hist"]["load_50"] == pytest.approx(p20["premium_hist"]["pure"] * 1.5)


def test_loo_gap_and_worst_five_year_reserve():
    mod = load()
    # Trois déclenchements d'affilée, puis calme. Prime pure 0,2.
    triggers_source = [1, 2, 3, 4, 10, 11, 12, 13, 14, 15]
    priced = mod.price_contract(list(range(10)), triggers_source, 0.20)
    assert priced["loo"]["freq"] is not None
    assert 0.0 <= priced["loo"]["freq"] <= 1.0
    windows = priced["worst5"]["windows"]
    assert windows
    assert windows[0]["claims"] >= 1
    loaded = priced["premium_hist"]["load_30"]
    worst = priced["worst5"]["hist"]["load_30"][0]
    assert worst["premiums_paid"] == pytest.approx(5 * loaded)
    assert worst["deficit"] == pytest.approx(worst["claims"] - worst["premiums_paid"])
    assert worst["reserve"] == pytest.approx(max(0.0, worst["deficit"]))


def test_mann_kendall_detects_a_monotone_series():
    mod = load()
    up = mod.mann_kendall([1, 2, 3, 4, 5])
    assert up["s"] == 10
    assert up["tau_b"] == pytest.approx(1.0)
    assert up["z"] > 0
    assert up["p"] < 0.05
    assert up["sen_slope_mm_per_year"] == pytest.approx(1.0)
    down = mod.mann_kendall([5, 4, 3, 2, 1])
    assert down["s"] == -10
    assert down["p"] < 0.05
    flat = mod.mann_kendall([3, 3, 3, 3, 3])
    assert flat["s"] == 0
    assert flat["p"] == pytest.approx(1.0)


def test_half_up_rounds_halves_away_from_zero():
    mod = load()
    assert mod.half_up_int(1.5) == 2
    assert mod.half_up_int(2.5) == 3
    assert mod.half_up_int(0.5) == 1
    assert mod.half_up_int(2.4) == 2


def test_keccak256_matches_the_solidity_empty_and_abc_digests():
    mod = load()
    assert mod.keccak256(b"").hex() == (
        "c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470"
    )
    assert mod.keccak256(b"abc").hex() == (
        "4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45"
    )


def test_climatology_hash_is_keccak_of_the_csv_bytes():
    mod = load()
    years = list(range(1982, 2027))
    totals = list(range(1000, 1045))
    digest = mod.climatology_hash(years, totals)
    raw = "".join(f"{year},{total}\n" for year, total in zip(years, totals)).encode("ascii")
    assert digest == "0x" + mod.keccak256(raw).hex()
    assert len(raw.splitlines()) == 45
    assert len(digest) == 66


def test_binomial_p_is_between_0_and_1():
    mod = load()
    fair = mod.binomial_p(10, 20, 0.5)
    extreme = mod.binomial_p(20, 20, 0.5)
    assert 0.0 <= fair <= 1.0
    assert fair == pytest.approx(1.0)
    assert 0.0 <= extreme < 1e-4


def test_published_pricing_file_is_consistent():
    mod = load()
    assert JSON_PATH.is_file(), "MED_INDEX_PRICING.json manquant : lancer med_index_pricing.py"
    payload = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    assert payload["real_money"] is False
    assert payload["seas5"] is False
    assert payload["c3s"] is False
    assert payload["source"]["product"].startswith("CHIRPS v3.0")
    contract = payload["contract_djf"]
    assert contract["n"] == 45
    assert len(contract["totals_milli_mm"]) == 45
    assert contract["year_start"] == 1982 and contract["year_end"] == 2026
    assert contract["CLIMATOLOGY_HASH"] == mod.climatology_hash(
        contract["years"], contract["totals_milli_mm"]
    )
    climatology = (ROOT / "data" / "truth" / "chirps_med" / "DJF_CLIMATOLOGY.csv").read_bytes()
    assert contract["CLIMATOLOGY_HASH"] == "0x" + mod.keccak256(climatology).hex()
    assert contract["PINNED_SCRIPT_HASH"] == mod.pinned_script_hash()
    assert contract["CLIMATOLOGY_HASH"].startswith("0x")
    assert len(contract["CLIMATOLOGY_HASH"]) == 66
    assert contract["P20"]["n_trigger"] == contract["P20"]["n_trigger_strict"]
    assert contract["P33"]["n_trigger"] == contract["P33"]["n_trigger_strict"]
    assert contract["P20"]["THRESHOLD_MILLI_MM"] < contract["P33"]["THRESHOLD_MILLI_MM"]
    assert isinstance(contract["P20"]["THRESHOLD_MILLI_MM"], int)
    assert isinstance(contract["P33"]["THRESHOLD_MILLI_MM"], int)
    assert payload["definitions"]["p20"] == 0.20
    assert payload["definitions"]["p33"] == 0.33
    series = payload["series"]
    for region in ("MED", "W", "C", "E"):
        assert region in series
        for season in mod.SEASONS:
            block = series[region][season]
            assert block["P20"]["threshold_mm"] < block["P33"]["threshold_mm"]
            assert block["P20"]["freq"] < block["P33"]["freq"]
            assert len(block["years"]) == block["P20"]["n"] == block["P33"]["n"]
            for name in ("P20", "P33"):
                contract = block[name]
                assert len(contract["trigger"]) == contract["n"]
                assert contract["n_trigger"] == sum(contract["trigger"])
                for freq in (contract["freq"], contract["loo"]["freq"], contract["last20"]["freq"]):
                    assert 0.0 <= freq <= 1.0
                assert contract["freq"] == pytest.approx(contract["n_trigger"] / contract["n"])
                for key in ("premium_hist", "premium_last20"):
                    prem = contract[key]
                    assert prem["pure"] == pytest.approx(
                        contract["freq"] if key == "premium_hist" else contract["last20"]["freq"]
                    )
                    assert prem["load_30"] == pytest.approx(prem["pure"] * 1.3)
                    assert prem["load_50"] == pytest.approx(prem["pure"] * 1.5)
                    assert 0.0 <= prem["pure"] <= 1.0
            assert all(a <= b for a, b in zip(block["P20"]["trigger"], block["P33"]["trigger"]))
    text = MD_PATH.read_text(encoding="utf-8")
    lines = text.splitlines()
    i = 0
    tables = 0
    while i < len(lines):
        if lines[i].strip() == "":
            i += 1
            continue
        assert lines[i].startswith("Légende : "), lines[i]
        assert not lines[i].startswith("|")
        i += 1
        assert i < len(lines) and lines[i].strip() == ""
        i += 1
        assert lines[i].startswith("|")
        while i < len(lines) and lines[i].startswith("|"):
            i += 1
        tables += 1
    assert tables >= 8
    # Le markdown affiche les mêmes primes que le JSON (MED, DJF, P20).
    med = series["MED"]["DJF"]["P20"]
    assert f"{med['freq']:.4f}" in text
    assert f"{med['premium_hist']['load_30']:.4f}" in text
    assert f"{med['premium_hist']['load_50']:.4f}" in text
    assert math.isclose(med["premium_hist"]["load_30"], med["premium_hist"]["pure"] * 1.3)
