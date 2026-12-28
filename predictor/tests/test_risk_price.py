"""Tests du prix estimé (scripts/risk_price.py). Aucun réseau."""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import risk_price as rp  # noqa: E402

INDEPENDENT = np.eye(3)


def test_beta_cdf_known_values():
    assert rp.beta_cdf(0.3, 1, 1) == pytest.approx(0.3)
    assert rp.beta_cdf(0.5, 4.5, 4.5) == pytest.approx(0.5)
    # Beta(2, 3) : F(x) = 6x² - 8x³ + 3x⁴
    assert rp.beta_cdf(0.4, 2, 3) == pytest.approx(6 * 0.16 - 8 * 0.064 + 3 * 0.0256)


def test_prudence_shrinks_with_more_years():
    assert rp.prudent_probability(9, 45) - 0.2 > rp.prudent_probability(90, 450) - 0.2 > 0


def test_event_never_seen_is_not_free():
    assert rp.price(0, 45, 0, INDEPENDENT, 0.5)["total"] > 0


def test_price_rises_as_zone_fills_and_parts_add_up():
    totals = []
    for fill in (0.0, 0.25, 0.5, 0.75, 1.0):
        quote = rp.price(9, 45, 0, INDEPENDENT, fill)
        assert quote["total"] == pytest.approx(
            sum(v for name, v in quote.items() if name != "total"))
        totals.append(quote["total"])
    assert totals == sorted(totals) and totals[0] < totals[-1]


def test_same_risk_everywhere_costs_full_capital():
    assert rp.capital_load(0, 0.4, np.ones((3, 3)), 0.1) == pytest.approx(rp.LAMBDA * 0.4)


def test_dry_first_month_costs_more_than_wet():
    result = rp.build(rp.load_months(rp.OUT_DIR / "chirps_med_monthly_v3.csv"))
    for cell in result["cells"].values():
        for drop in (10, 20, 30):
            hits = [cell["cases"][f"{state}|{drop}"]["k"] for state in ("dry", "normal", "wet")]
            assert hits == sorted(hits, reverse=True)


def test_aube_is_priced_on_april_to_july_and_leaves_other_zones_unchanged():
    months = rp.load_months(rp.OUT_DIR / "chirps_med_monthly_v3.csv")
    aube = rp.load_months(rp.OUT_DIR / "aube_monthly_v3.csv")
    gauges = rp.load_months(rp.OUT_DIR / "aube_meteofrance_monthly.csv")
    before, result = rp.build(months), rp.build(months)
    rp.add_local(result, {**months, **aube}, gauges)
    for key, cell in before["cells"].items():
        assert result["cells"][key] == cell
    assert result["backtest"] == before["backtest"]
    cell = result["cells"]["AUBE|AMJJ"]
    assert cell["years"] == list(range(1981, cell["years"][-1] + 1))
    assert cell["mm"][0] == pytest.approx(
        sum(aube["AUBE", 1981, month] for month in (4, 5, 6, 7)), abs=0.051)
    assert result["gauges"]["cell"]["years"] == cell["years"]
    assert len(result["corr"]["AMJJ"]) == len(result["zones"]) == 4


def test_page_prices_add_up_and_match_the_chosen_source():
    import json

    import build_risk_page as page

    result = json.loads((rp.OUT_DIR / "RISK_PRICE.json").read_text(encoding="utf-8"))
    gauges, chirps = page.page_data(result, "gauges"), page.page_data(result)
    assert page.TEMPLATE.read_text(encoding="utf-8").count(page.MARKER) == 1
    for data, other in ((chirps, gauges), (gauges, chirps)):
        level = data["level"]
        assert level["k"] == sum(mm <= level["mm"] for mm in data["rain"])
        assert level["empty"] < level["parts"]["total"] < level["full"]
        assert level["other"]["total"] == pytest.approx(other["level"]["parts"]["total"])


def test_page_shows_chirps_at_thirty_percent_with_honest_payment_record():
    import json

    import build_risk_page as page

    result = json.loads((rp.OUT_DIR / "RISK_PRICE.json").read_text(encoding="utf-8"))
    data = page.page_data(result)
    assert (data["source"], data["level"]["pct"]) == ("chirps", 30)
    assert data["level"]["mm"] == pytest.approx(0.7 * data["normal"])
    check = data["check"]
    assert len(check["paid"]) + len(check["missed"]) == data["level"]["other"]["k"]
    assert len(check["paid"]) + len(check["extra"]) == data["level"]["k"]
    assert check["missed"] == [1982, 2010]


def test_wheat_link_measures_dry_years():
    from crop_prices import link

    rows = [{"year": y, "before": 100.0, "after": 150.0 if y < 5 else 100.0} for y in range(40)]
    rain = {y: 100.0 if y < 5 else 300.0 for y in range(40)}
    got = link(rows, rain, 150.0)
    assert (got["k"], got["n"], got["up"]) == (5, 40, 5)
    assert abs(got["dry"] - 0.5) < 1e-9 and got["others"] == 0
    assert got["chance"] < 0.01


def test_site_page_is_up_to_date():
    from build_risk_page import render

    page = ROOT.parent / "site" / "public" / "secheresse.html"
    assert page.read_text(encoding="utf-8") == render()
